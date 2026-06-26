const mongoose = require('mongoose');

const DonorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    bloodGroup: { type: String, required: true },
    locationUrl: { type: String, required: true },
    status: { type: String, default: 'Available' },
    alertSent: { type: Boolean, default: false },
    role: { type: String, default: 'donor' },
    ambulanceLat: { type: Number, default: null },
    ambulanceLng: { type: Number, default: null },
    ambulanceAlertSent: { type: Boolean, default: false },
    ambulanceRequested: { type: Boolean, default: false },
    pickedUp: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Donor', DonorSchema);
