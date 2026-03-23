const mongoose = require('mongoose');
const { Schema } = mongoose;

const addonSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['contacts', 'messages', 'ai_tokens', 'team_seat'],
        required: true
    },
    unit_amount: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'INR'
    },
    is_active: {
        type: Boolean,
        default: true
    },
    metadata: {
        type: Schema.Types.Mixed,
        default: {}
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'addons'
});

// Virtual for ID
addonSchema.virtual('id').get(function () {
    return this._id.toHexString();
});

addonSchema.set('toJSON', { virtuals: true });
addonSchema.set('toObject', { virtuals: true });

const Addon = mongoose.model('Addon', addonSchema);

module.exports = Addon;
