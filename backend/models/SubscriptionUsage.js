const mongoose = require('mongoose');
const { Schema } = mongoose;

const subscriptionUsageSchema = new Schema({
    subscription_id: {
        type: Schema.Types.ObjectId,
        ref: 'Subscription',
        required: true
    },
    client_id: {
        type: Schema.Types.ObjectId,
        ref: 'Client',
        required: true
    },
    month: {
        type: String, // YYYY-MM
        required: true
    },
    counters: {
        contacts: { type: Number, default: 0 },
        messages: { type: Number, default: 0 },
        ai_tokens: { type: Number, default: 0 },
        flows: { type: Number, default: 0 },
        campaigns: { type: Number, default: 0 },
        team_members: { type: Number, default: 0 }
    },
    usage_period_start: {
        type: Date,
        required: true
    },
    usage_period_end: {
        type: Date,
        required: true
    },
    metadata: {
        type: Schema.Types.Mixed,
        default: {}
    },
    alerted_thresholds: {
        type: Map,
        of: [Number], // e.g., contacts: [80, 100]
        default: {}
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'subscription_usage'
});

// Indexes
subscriptionUsageSchema.index({ client_id: 1, month: 1 }, { unique: true });

// Virtual for ID
subscriptionUsageSchema.virtual('id').get(function () {
    return this._id.toHexString();
});

subscriptionUsageSchema.set('toJSON', { virtuals: true });
subscriptionUsageSchema.set('toObject', { virtuals: true });

const SubscriptionUsage = mongoose.model('SubscriptionUsage', subscriptionUsageSchema);

module.exports = SubscriptionUsage;

