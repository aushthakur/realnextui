🚀 RealNext / Synditech – SaaS Commercial Upgrade Plan

Version: 2.0
Purpose: Enable 7-day trial, subscription lifecycle, billing automation, usage tracking, enforcement, and revenue analytics.

1️⃣ OBJECTIVE

Transform the platform from a feature-based product into a fully commercial SaaS system with:

7-Day Free Trial

Recurring Subscriptions (Monthly / Yearly)

Plan & Feature Controls

Usage-Based Limits

Razorpay Subscription Integration

Invoice Generation (GST compliant)

Dunning & Grace Period Logic

Add-On Monetization

Admin Revenue Dashboard

Account Restriction Engine

2️⃣ SUBSCRIPTION ARCHITECTURE
2.1 Subscription Model
Subscription {
  _id,
  client_id,
  plan_id,

  status: "trialing" | "active" | "past_due" | "cancelled" | "paused",

  trial_start,
  trial_end,

  current_period_start,
  current_period_end,

  razorpay_subscription_id,
  razorpay_customer_id,

  cancel_at_period_end,
  grace_period_until,

  created_at,
  updated_at
}
2.2 Subscription States
Status	Meaning
trialing	In 7-day free trial
active	Paid & valid
past_due	Payment failed
cancelled	Subscription cancelled
paused	Manual admin suspension
3️⃣ 7-DAY TRIAL SYSTEM
3.1 Trial Creation

On new client signup:

Assign default Trial Plan

Create Subscription:

status = trialing

trial_start = now

trial_end = now + 7 days

3.2 Trial Expiry Cron (Daily Job)
if (subscription.status === "trialing" && trial_end < now) {
  if (hasValidPaymentMethod) {
    convertToActive();
  } else {
    subscription.status = "past_due";
    restrictAccount();
  }
}
3.3 Trial Restrictions

During trial:

Allow WA Marketing

Allow LMS

Limit usage:

500 contacts

500 messages

1 Flow

Limited AI tokens

Purpose: Show power without abuse.

4️⃣ PLAN ENGINEERING
4.1 Plan Model
Plan {
  name,
  price_monthly,
  price_yearly,
  currency,
  description,

  features: {
    lms: Boolean,
    wa_marketing: Boolean,
    flows: Boolean,
    ai_bots: Boolean,
    inventory: Boolean,
    drip_matrix: Boolean
  },

  limits: {
    max_contacts,
    max_messages_per_month,
    max_ai_tokens,
    max_team_members,
    max_flows,
    max_campaigns_per_month
  },

  is_active
}
4.2 Feature vs Limit Logic

Feature = Access Control

Limit = Scale Control

Example:

flows = true

max_flows = 2

5️⃣ USAGE TRACKING ENGINE
5.1 Usage Model
Usage {
  client_id,
  billing_cycle: "2026-02",

  contacts_count,
  messages_sent,
  ai_tokens_used,
  active_flows,
  team_members_count,

  updated_at
}
5.2 Usage Increment Triggers
Action	Counter Update
Add Contact	contacts_count++
Send Campaign	messages_sent += count
AI Response	ai_tokens_used += tokens
Create Flow	active_flows++
Add Team	team_members_count++
5.3 Monthly Reset

On new billing cycle:

Reset monthly counters

Keep total contacts count persistent

6️⃣ HARD LIMIT ENFORCEMENT

All enforcement must be backend-side.

Example:

if (usage.contacts_count >= plan.limits.max_contacts) {
  throw new Error("Contact limit reached. Upgrade required.");
}

Never rely on frontend hiding only.

7️⃣ RAZORPAY SUBSCRIPTION FLOW
7.1 Subscription Creation

Create Razorpay Plan

Create Razorpay Subscription

Store:

razorpay_subscription_id

razorpay_customer_id

7.2 Required Webhooks

subscription.activated

subscription.charged

subscription.cancelled

payment.failed

7.3 Webhook Sync Example
if (event === "subscription.charged") {
  subscription.status = "active";
  subscription.current_period_end = next_billing_date;
}

Always verify webhook signature.

8️⃣ DUNNING & GRACE PERIOD SYSTEM

When payment fails:

Day 1 → Reminder Email
Day 3 → Reminder
Day 5 → Warning
Day 7 → Restrict features

Update:

subscription.status = "past_due";
subscription.grace_period_until = today + 5 days;

After grace:

Disable Campaign sending

Disable AI bots

Keep data safe

9️⃣ ADD-ON MONETIZATION SYSTEM
9.1 Addon Model
Addon {
  name,
  type: "contacts" | "messages" | "ai_tokens" | "team_seat",
  unit_amount,
  price,
  is_active
}
9.2 Client Addon
ClientAddon {
  client_id,
  addon_id,
  quantity,
  expires_at
}

Effective limit:

Plan Limit + Addon Quantity
🔟 BILLING & INVOICE SYSTEM
10.1 Invoice Model
Invoice {
  invoice_number,
  client_id,
  subscription_id,
  amount,
  gst_amount,
  total_amount,
  status,
  pdf_url,
  issued_at
}
10.2 Billing Page Must Show

Current Plan

Next Billing Date

Usage vs Limit

Upgrade / Downgrade

Cancel Plan

Download Invoices

GST Details Input

1️⃣1️⃣ ACCOUNT RESTRICTION ENGINE

If:

Trial expired

Subscription cancelled

Payment failed beyond grace

Set:

client.account_status = "restricted";

Middleware blocks:

Campaign creation

AI bots

Flow creation

Login allowed (read-only access).

1️⃣2️⃣ ADMIN REVENUE DASHBOARD

Show:

Total MRR

ARR

Active Subscriptions

Trial Users

Churn Rate

Plan Distribution

Failed Payments

Revenue Growth Graph

Example MRR calculation:

MRR = sum(activeSubscriptions.price_monthly)
1️⃣3️⃣ CONVERSION OPTIMIZATION

Add:

Trial countdown banner

Upgrade modal

Feature lock icons

Usage progress bars

80% usage alert

“Upgrade to unlock AI Bots” popup

1️⃣4️⃣ SECURITY & ABUSE PROTECTION

Implement:

Rate limiting per tenant

Campaign send throttling

AI request throttling

BullMQ + Redis queue for WA sending

Socket.io Redis adapter for scaling

Daily subscription verification cron

1️⃣5️⃣ SCALABLE ARCHITECTURE UPGRADE

Add:

Redis (caching + queue)

BullMQ (background workers)

Worker service for campaign dispatch

Horizontal scaling readiness

Centralized tenant enforcement middleware

1️⃣6️⃣ RECOMMENDED PLAN STRUCTURE
Starter

LMS

1,000 contacts

2 team members

No AI

Growth

WA Marketing

10,000 contacts

5 team members

2 Flows

Pro

AI Bots

Unlimited Flows

50,000+ contacts

Advanced analytics

Enterprise

White-label

API access

Custom domain

Dedicated support

1️⃣7️⃣ IMPLEMENTATION PRIORITY ORDER

Subscription Model

Usage Tracking

Hard Limit Enforcement

Razorpay Webhooks

Invoice Generation

Dunning System

Admin Revenue Dashboard

Add-ons

Conversion Optimization UI

✅ FINAL OUTCOME

After implementing this update:

You have a production-grade SaaS billing system

Revenue is protected

Abuse is prevented

Trials convert better

Upselling becomes easy

Enterprise clients can trust your platform