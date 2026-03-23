const mongoose = require('mongoose');
const { Schema } = mongoose;

const facebookPageConnectionSchema = new Schema({
    client_id: {
        type: Schema.Types.ObjectId,
        ref: 'Client',
        required: true
    },
    page_id: {
        type: String,
        required: true
    },
    page_name: {
        type: String,
        required: true
    },
    access_token: {
        type: String,
        required: true
    },
    status: {
        type: String,
        default: 'active',
        enum: ['active', 'inactive', 'disconnected']
    },
    is_lead_sync_enabled: {
        type: Boolean,
        default: true
    },
    last_sync_at: {
        type: Date,
        required: false
    },
    metadata: {
        type: Schema.Types.Mixed,
        default: {}
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'facebook_page_connections'
});

// Safety guard: page connections are never hard-deleted by normal flows.
// Use status transitions (active/inactive/disconnected) instead.
const blockHardDelete = function (next) {
    next(new Error('Hard delete is blocked for FacebookPageConnection. Use status=disconnected instead.'));
};

facebookPageConnectionSchema.pre('deleteOne', { document: true, query: false }, blockHardDelete);
facebookPageConnectionSchema.pre('deleteOne', { document: false, query: true }, blockHardDelete);
facebookPageConnectionSchema.pre('findOneAndDelete', blockHardDelete);
facebookPageConnectionSchema.pre('findByIdAndDelete', blockHardDelete);
facebookPageConnectionSchema.pre('deleteMany', blockHardDelete);

// Indexes
facebookPageConnectionSchema.index({ client_id: 1, page_id: 1 }, { unique: true });

// Virtual for ID
facebookPageConnectionSchema.virtual('id').get(function () {
    return this._id.toHexString();
});

// Virtual for lead forms
facebookPageConnectionSchema.virtual('leadForms', {
    ref: 'FacebookLeadForm',
    localField: '_id',
    foreignField: 'page_connection_id'
});

facebookPageConnectionSchema.set('toJSON', { virtuals: true });
facebookPageConnectionSchema.set('toObject', { virtuals: true });

const FacebookPageConnection = mongoose.model('FacebookPageConnection', facebookPageConnectionSchema);

module.exports = FacebookPageConnection;

