const mongoose = require('mongoose');

const EdgeSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'Node', required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'Node', required: true },
    label: { type: String, enum: ['includes', 'depends on', 'used in', 'related to'], default: 'related to' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Edge', EdgeSchema);
