const mongoose = require('mongoose');
const { Schema } = mongoose;

const knowledgeBaseSchema = new Schema({
    client_id: {
        type: Schema.Types.ObjectId,
        ref: 'Client',
        required: true
    },
    kb_id: {
        type: String,
        required: true,
        unique: true // The external ID from Meta/WFB
    },
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: false
    },
    document_count: {
        type: Number,
        default: 0
    },
    total_chunks: {
        type: Number,
        default: 0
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
    collection: 'knowledge_bases'
});

// Virtual for ID
knowledgeBaseSchema.virtual('id').get(function () {
    return this._id.toHexString();
});

knowledgeBaseSchema.set('toJSON', { virtuals: true });
knowledgeBaseSchema.set('toObject', { virtuals: true });

const KnowledgeBase = mongoose.model('KnowledgeBase', knowledgeBaseSchema);

module.exports = KnowledgeBase;
