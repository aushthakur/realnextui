const { User, ClientUser, Client, Subscription, Plan, PlanFeature, Feature, LoginHistory } = require('../models');
const { generateAccessToken, generateRefreshToken, buildTokenPayload, revokeAllUserTokens } = require('../utils/jwt');
const { ApiError } = require('../middleware/errorHandler');
const { logAuthEvent } = require('../middleware/auditLogger');
const bcrypt = require('bcryptjs');
const logger = require('../config/logger');
const axios = require('axios');

/**
 * Authentication Service
 * Handles login, registration, token management
 */


class AuthService {
    /**
     * Login with email and password
     */
    async login(email, password, req) {
        const normalizedEmail = email ? email.trim().toLowerCase() : '';

        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            await logAuthEvent(req, 'login_failed', false, null, 'User not found');
            throw ApiError.unauthorized('Invalid email or password');
        }

        const validPassword = await user.validatePassword(password);
        if (!validPassword) {
            await Promise.all([
                this.logLogin(user.id, 'password', false, req, 'Invalid password'),
                logAuthEvent(req, 'login_failed', false, user.id, 'Invalid password')
            ]);
            throw ApiError.unauthorized('Invalid email or password');
        }

        if (user.status !== 'active') {
            await Promise.all([
                this.logLogin(user.id, 'password', false, req, 'User account is not active'),
                logAuthEvent(req, 'login_failed', false, user.id, `Account status: ${user.status}`)
            ]);
            throw ApiError.unauthorized('Account is suspended or inactive');
        }

        console.log(`[LOGIN-DEBUG] Step 1: Password Validated for ${user.email}`);

        // Get user context (tenant/partner)
        console.log(`[LOGIN-DEBUG] Step 2: Fetching User Context...`);
        const context = await this.getUserContext(user);
        console.log(`[LOGIN-DEBUG] Step 3: Context Fetched.`);

        // Generate tokens
        console.log(`[LOGIN-DEBUG] Step 4: Building Token Payload...`);
        const tokenPayload = buildTokenPayload(user, context);
        console.log(`[LOGIN-DEBUG] Step 5: Payload Built: ${JSON.stringify(tokenPayload).substring(0, 50)}...`);

        console.log(`[LOGIN-DEBUG] Step 6: Generating Access Token...`);
        const accessToken = generateAccessToken(tokenPayload);
        console.log(`[LOGIN-DEBUG] Step 7: Access Token Generated.`);

        console.log(`[LOGIN-DEBUG] Step 8: Generating Refresh Token...`);
        const refreshToken = await generateRefreshToken(
            user.id,
            req.get('User-Agent'),
            req.ip
        );
        console.log(`[LOGIN-DEBUG] Step 9: Refresh Token Generated.`);

        // Update last login and log events in parallel to speed up response
        console.log(`[LOGIN-DEBUG] Step 10: Updating Last Login and Logging Events...`);
        user.last_login_at = new Date();

        await Promise.all([
            user.save(),
            this.logLogin(user.id, 'password', true, req),
            logAuthEvent(req, 'login', true, user.id)
        ]);

        console.log(`[LOGIN-DEBUG] Step 11: Background tasks completed.`);

        return {
            user: user.toSafeJSON(),
            token: accessToken,
            refresh_token: refreshToken,
            context: {
                client: context.client,
                clientRole: context.clientRole,
                subscription: context.subscription ? {
                    plan_code: context.planCode,
                    status: context.subscription.status,
                    features: context.features
                } : null
            }
        };
    }

    /**
     * Register new user
     */
    async register(userData, req, partnerCode = null) {
        // Check if user exists
        let user = await User.findOne({ email: userData.email });

        if (user) {
            const isExplicitlyDeleted = !user.status || user.status === 'deleted' || user.status === 'deactivated' || user.status === 'inactive';
            const clientCount = await ClientUser.countDocuments({ user_id: user._id });
            const isOrphaned = clientCount === 0;

            const isDeletedOrOrphaned = isExplicitlyDeleted || isOrphaned;

            // If user is verified AND active/has workspaces, block re-registration
            if (user.email_verified && !isDeletedOrOrphaned) {
                throw ApiError.conflict('Email already registered');
            }

            // Allow re-registration: reset account with new credentials
            user.password_hash = userData.password;
            user.name = userData.name;
            user.phone = userData.phone;
            user.status = 'active';
            user.email_verified = false; // Will be set true after OTP verification in the route
            await user.save();

            logger.info(`Reinstated ${isDeletedOrOrphaned ? 'deleted/orphaned' : 'unverified'} user account: ${userData.email}`);
        } else {
            // Create new user
            user = await User.create({
                email: userData.email,
                password_hash: userData.password,
                name: userData.name,
                phone: userData.phone,
                email_verified: false,
                status: 'active'
            });
        }

        // Check if client already exists for this email to avoid duplicate client creation on 
        // resumed registrations. 
        let client = await Client.findOne({ email: userData.email });

        if (!client) {
            // Create client for the user with restricted defaults
            client = await Client.create({
                name: userData.company_name || `${userData.name}'s Organization`,
                email: userData.email,
                phone: userData.phone,
                status: 'active',
                environment: 'production',
                settings: {
                    menu_access: {
                        lms: false,
                        wa_marketing: false,
                        inventory: false
                    }
                }
            });

            // Make user the client owner
            await ClientUser.create({
                client_id: client._id,
                user_id: user._id,
                role: 'admin',
                is_owner: true,
                permissions: []
            });

            // Create trial subscription if default plan exists
            await this.createTrialSubscription(client._id);
        }

        // Get user context
        const context = await this.getUserContext(user);

        // Generate tokens
        const tokenPayload = buildTokenPayload(user, context);
        const accessToken = generateAccessToken(tokenPayload);
        const refreshToken = await generateRefreshToken(user.id);

        // Log registration
        await logAuthEvent(req, 'register', true, user.id);

        return {
            user: user.toSafeJSON(),
            token: accessToken,
            refresh_token: refreshToken,
            client: client.toObject({ virtuals: true })
        };
    }

    /**
     * Google OAuth login/signup
     */
    async googleAuth(googleData, req) {
        let user = await User.findOne({ google_id: googleData.id });

        // Check if user exists by email but no google_id
        if (!user) {
            user = await User.findOne({ email: googleData.email });
            if (user) {
                // Link Google account
                user.google_id = googleData.id;
                user.email_verified = true;
                user.avatar_url = user.avatar_url || googleData.picture;
                await user.save();
            }
        }

        // Create new user if doesn't exist
        if (!user) {
            user = await User.create({
                email: googleData.email,
                name: googleData.name,
                google_id: googleData.id,
                avatar_url: googleData.picture,
                email_verified: true,
                status: 'active'
            });

            // Create client for new user with restricted defaults
            const client = await Client.create({
                name: `${googleData.name}'s Organization`,
                email: googleData.email,
                status: 'active',
                environment: 'production',
                settings: {
                    menu_access: {
                        lms: false,
                        wa_marketing: false,
                        inventory: false
                    }
                }
            });

            await ClientUser.create({
                client_id: client._id,
                user_id: user._id,
                role: 'admin',
                is_owner: true
            });

            await this.createTrialSubscription(client._id);
        }

        if (user.status !== 'active') {
            throw ApiError.unauthorized('Account is suspended');
        }

        // Get context and generate tokens
        const context = await this.getUserContext(user);
        const tokenPayload = buildTokenPayload(user, context);
        const accessToken = generateAccessToken(tokenPayload);
        const refreshToken = await generateRefreshToken(user.id);

        user.last_login_at = new Date();
        await user.save();
        await this.logLogin(user._id, 'google', true, req);

        return {
            user: user.toSafeJSON(),
            token: accessToken,
            refresh_token: refreshToken,
            context: {
                client: context.client
            }
        };
    }

    /**
     * Refresh access token
     */
    async refreshAccessToken(userId, req) {
        const user = await User.findById(userId);
        if (!user || user.status !== 'active') {
            throw ApiError.unauthorized('Invalid user');
        }

        const context = await this.getUserContext(user);
        const tokenPayload = buildTokenPayload(user, context);
        const accessToken = generateAccessToken(tokenPayload);

        return { token: accessToken };
    }

    /**
     * Logout - revoke all tokens
     */
    async logout(userId) {
        await revokeAllUserTokens(userId);
        return { success: true };
    }

    /**
     * Get user context (tenant, partner, subscription)
     */
    async getUserContext(user) {
        const context = {};
        const resolvedUserId = user?._id || user?.id;
        if (!resolvedUserId) {
            return context;
        }

        // Get client membership (prefer owner)
        // Use lean() for faster execution as we only need the data
        const clientUser = await ClientUser.findOne({ user_id: resolvedUserId, deleted_at: null })
            .populate({
                path: 'client_id',
                match: { status: 'active' },
                select: 'name email metadata settings'
            })
            .sort({ is_owner: -1 })
            .lean();

        const finalClientUser = clientUser;

        if (finalClientUser?.client_id) {
            context.client = finalClientUser.client_id;
            context.clientRole = finalClientUser.role;
            context.settings = finalClientUser.settings || {};

            // Get subscription
            // Use lean() and more specific population
            const subscription = await Subscription.findOne({
                client_id: finalClientUser.client_id._id,
                status: { $in: ['trial', 'active'] }
            })
                .populate({
                    path: 'plan_id',
                    select: 'name code features',
                    populate: {
                        path: 'planFeatures',
                        match: { is_enabled: true },
                        select: 'is_enabled feature_id',
                        populate: {
                            path: 'feature_id',
                            select: 'name code is_enabled'
                        }
                    }
                })
                .sort({ created_at: -1 })
                .lean();

            if (subscription) {
                context.subscription = subscription;
                context.planCode = subscription.plan_id?.code;

                try {
                    const fromPlanFeatures = subscription.plan_id?.planFeatures
                        ?.filter(pf => pf.feature_id?.is_enabled)
                        .map(pf => pf.feature_id.code) || [];
                    const fromBooleanFeatures = Object.entries(subscription.plan_id?.features || {})
                        .filter(([, enabled]) => enabled === true)
                        .map(([code]) => code);

                    context.features = [...new Set([...fromPlanFeatures, ...fromBooleanFeatures])];
                } catch (err) {
                    console.error(`[AUTH] Error processing features: ${err.message}`);
                    context.features = [];
                }
            }
        }

        return context;
    }

    /**
     * Create trial subscription for new tenant
     */
    async createTrialSubscription(clientId) {
        // Find default plan (usually 'starter' or 'free')
        let plan = await Plan.findOne({ is_active: true, is_public: true })
            .sort({ price_monthly: 1 });

        if (!plan) {
            logger.warn('No active plans found for trial subscription');
            return null;
        }

        const now = new Date();
        const trialDays = plan.trial_days || 14;
        const trialEnd = new Date(now.getTime() + trialDays * 24 * 60 * 60 * 1000);

        return Subscription.create({
            client_id: clientId,
            plan_id: plan.id,
            status: 'trial',
            billing_cycle: 'monthly',
            current_period_start: now,
            current_period_end: trialEnd,
            trial_ends_at: trialEnd
        });
    }

    /**
     * Log login attempt
     */
    async logLogin(userId, method, success, req, failureReason = null) {
        await LoginHistory.create({
            user_id: userId,
            login_method: method,
            ip_address: req.ip,
            user_agent: req.get('User-Agent'),
            success,
            failure_reason: failureReason
        });
    }

    /**
     * Change password
     */
    async changePassword(userId, oldPassword, newPassword) {
        const user = await User.findById(userId);
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        const validPassword = await user.validatePassword(oldPassword);
        if (!validPassword) {
            throw ApiError.badRequest('Current password is incorrect');
        }

        user.password_hash = newPassword;
        await user.save();

        // Revoke all existing tokens
        await revokeAllUserTokens(userId);

        return { success: true };
    }
    /**
     * Complete onboarding flow
     */
    async completeOnboarding(userId, onboardingData) {
        const user = await User.findById(userId);
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        // Update user metadata
        user.metadata = {
            ...user.metadata,
            role: onboardingData.role
        };
        await user.save();

        // Find primary client associated with user
        const clientUser = await ClientUser.findOne({ user_id: userId, role: 'admin' })
            .populate('client_id');

        if (clientUser && clientUser.client_id) {
            const client = clientUser.client_id;

            client.name = onboardingData.companyName || client.name;
            client.metadata = {
                ...client.metadata,
                industry: onboardingData.industry,
                company_size: onboardingData.companySize,
                website: onboardingData.website
            };
            await client.save();

            return {
                user: user.toSafeJSON(),
                client: client.toObject({ virtuals: true })
            };
        }

        return { user: user.toSafeJSON() };
    }

    /**
     * Extract company details from website using OpenAI
     */
    async extractCompanyInfoFromWebsite(url) {
        if (!url) throw ApiError.badRequest('Website URL is required');

        // Ensure URL has protocol
        let fetchUrl = url;
        if (!/^https?:\/\//i.test(url)) {
            fetchUrl = 'https://' + url;
        }

        let title = '';
        let description = '';
        let bodyText = '';
        let scrapeError = null;

        try {
            logger.info(`[AI-ONBOARDING] Fetching website content: ${fetchUrl}`);

            // Fetch website landing page with more realistic headers and longer timeout
            const response = await axios.get(fetchUrl, {
                timeout: 8000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.9'
                },
                validateStatus: (status) => status < 500 // Don't throw for 404s etc.
            });

            const html = response.data.toString();

            // Extract raw metadata for AI processing
            title = (html.match(/<title>(.*?)<\/title>/i) || [])[1] || '';
            description = (html.match(/<meta name="description" content="(.*?)"/i) ||
                html.match(/<meta property="og:description" content="(.*?)"/i) || [])[1] || '';

            // Get some body text (first 3000 chars)
            bodyText = html.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gmi, '') // Remove scripts
                .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gmi, '')   // Remove styles
                .replace(/<[^>]*>?/gm, ' ')
                .substring(0, 3000)
                .replace(/\s+/g, ' ')
                .trim();

        } catch (error) {
            logger.warn(`[AI-ONBOARDING] Scraping failed for ${fetchUrl}: ${error.message}. Proceeding with URL-only analysis.`);
            scrapeError = error.message;
        }

        try {
            const prompt = `
                Website URL: ${url}
                Scrape Status: ${scrapeError ? `FAILED (${scrapeError})` : 'SUCCESS'}
                Page Title: ${title || 'N/A'}
                Meta Description: ${description || 'N/A'}
                Page Content Snippet: ${bodyText || 'N/A'}

                INSTRUCTIONS:
                Extract the following company details. If scraping failed or returned limited info, use the domain name and your internal knowledge to provide the most likely details for this company.
                
                1. Company Name (Professional brand name)
                2. Industry (Choose one: Real Estate, Financial Services, Technology, Healthcare, Education, Retail, Other)
                3. Company Size (Choose one: 1 to 5, 6 to 25, 26 to 50, 51 to 200, 201 to 1000, 1000+)

                Return ONLY a JSON object in this format:
                {
                  "companyName": "...",
                  "industry": "...",
                  "companySize": "..."
                }
            `;

            logger.info(`[AI-ONBOARDING] Requesting AI analysis for: ${url}`);

            const aiResponse = await axios.post('https://api.openai.com/v1/chat/completions', {
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: "You are an expert business analyst that extracts structured company data. Always return valid JSON." },
                    { role: "user", content: prompt }
                ],
                temperature: 0.2,
                response_format: { type: "json_object" }
            }, {
                headers: {
                    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            });

            const result = JSON.parse(aiResponse.data.choices[0].message.content);
            logger.info(`[AI-ONBOARDING] Extraction result: ${JSON.stringify(result)}`);

            return {
                ...result,
                website: url,
                aiAnalyzed: true
            };

        } catch (error) {
            logger.error(`[AI-ONBOARDING] Full extraction pipeline failed: ${error.message}. Triggering heuristic fallback.`);

            // Final fallback: Heuristic keyword mapping
            const heuristicResult = this.performHeuristicExtraction(url, title, bodyText);

            return {
                ...heuristicResult,
                website: url,
                heuristicFallback: true,
                warning: 'OpenAI analysis unavailable. Using best-guess heuristic.'
            };
        }
    }

    /**
     * Non-AI fallback: Extract details using keyword mapping and domain analysis
     */
    performHeuristicExtraction(url, title, body) {
        const text = (title + ' ' + body).toLowerCase();

        let industry = 'Other';
        let companyName = '';

        // 1. Try to get Company Name from Title or Domain
        if (title) {
            // Take first part of title before pipe, dash or colon
            companyName = title.split(/[|\-:]/)[0].trim();
        }
        if (!companyName || companyName.length < 2) {
            // Extract from domain (e.g., example.com -> Example)
            try {
                const domain = new URL(url.startsWith('http') ? url : 'https://' + url).hostname;
                companyName = domain.split('.')[0].charAt(0).toUpperCase() + domain.split('.')[0].slice(1);
            } catch (e) {
                companyName = 'New Partner';
            }
        }

        // 2. Industry Mapping
        const mapping = {
            'Real Estate': ['real estate', 'property', 'realty', 'housing', 'residential', 'commercial space', 'broker', 'condo', 'apartment'],
            'Financial Services': ['bank', 'finance', 'investment', 'wealth', 'trading', 'stock', 'loan', 'insurance', 'wealth management', 'accounting'],
            'Technology': ['software', 'saas', 'tech', 'cloud', 'digital', 'platform', 'app', 'developer', 'it services', 'cybersecurity'],
            'Healthcare': ['health', 'medical', 'clinic', 'hospital', 'patient', 'doctor', 'wellness', 'pharma', 'biotech'],
            'Education': ['university', 'school', 'college', 'learn', 'course', 'student', 'academic', 'training', 'education'],
            'Retail': ['shop', 'store', 'boutique', 'ecommerce', 'fashion', 'consumer', 'retail', 'marketplace']
        };

        for (const [ind, keywords] of Object.entries(mapping)) {
            if (keywords.some(k => text.includes(k))) {
                industry = ind;
                break;
            }
        }

        return {
            companyName,
            industry,
            companySize: '1 to 5' // Default safest guess
        };
    }

    /**
     * Complete onboarding: save company and role details for a new user
     */
    async completeOnboarding(userId, data) {
        const { industry, companySize, companyName, website, role } = data;

        // Find the user's client
        const clientUser = await ClientUser.findOne({ user_id: userId, is_owner: true });
        if (!clientUser) {
            throw ApiError.notFound('Client workspace not found for this user');
        }

        // Update client record with onboarding data
        const updatedClient = await Client.findByIdAndUpdate(
            clientUser.client_id,
            {
                $set: {
                    ...(companyName && { name: companyName }),
                    ...(website && { website }),
                    ...(industry && { 'settings.industry': industry }),
                    ...(companySize && { 'settings.company_size': companySize }),
                }
            },
            { new: true }
        );

        // Save role preference on the user object
        if (role) {
            await User.findByIdAndUpdate(userId, { 'metadata.role': role });
        }

        return {
            client: updatedClient,
            onboarding_completed: true
        };
    }
}

module.exports = new AuthService();
