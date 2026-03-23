const mongoose = require('mongoose');
const { Schema } = mongoose;

const planSchema = new Schema({
    code: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: false
    },
    price_monthly: {
        type: Number,
        required: true
    },
    price_yearly: {
        type: Number,
        required: false
    },
    currency: {
        type: String,
        default: 'INR'
    },
    billing_period: {
        type: String,
        default: 'monthly',
        enum: ['monthly', 'yearly', 'custom']
    },
    trial_days: {
        type: Number,
        default: 14
    },
    is_public: {
        type: Boolean,
        default: true
    },
    is_active: {
        type: Boolean,
        default: true
    },
    sort_order: {
        type: Number,
        default: 0
    },
    // Feature Toggles (Access Control)
    features: {
        lms: { type: Boolean, default: false },
        wa_marketing: { type: Boolean, default: false },
        ai_bots: { type: Boolean, default: false },
        flows: { type: Boolean, default: false },
        inventory: { type: Boolean, default: false }
    },
    // Usage Limits (Scale Control)
    limits: {
        max_contacts: { type: Number, default: 0 },
        max_messages_month: { type: Number, default: 0 },
        max_ai_tokens: { type: Number, default: 0 },
        max_team_members: { type: Number, default: 0 },
        max_flows: { type: Number, default: 0 },
        max_campaigns_month: { type: Number, default: 0 }
    },
    metadata: {
        type: Schema.Types.Mixed,
        default: {}
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'plans',
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for plan features
planSchema.virtual('planFeatures', {
    ref: 'PlanFeature',
    localField: '_id',
    foreignField: 'plan_id'
});

planSchema.index({ is_active: 1 });

// Virtual for ID
planSchema.virtual('id').get(function () {
    return this._id.toHexString();
});

planSchema.set('toJSON', { virtuals: true });
planSchema.set('toObject', { virtuals: true });

const Plan = mongoose.model('Plan', planSchema);

module.exports = Plan;

