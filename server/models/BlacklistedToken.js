const mongoose = require("mongoose");

const BlacklistedTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        index: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 7 * 24 * 60 * 60 // Automatically deleted after 7 days
    }
});

module.exports = mongoose.model(
    "BlacklistedToken",
    BlacklistedTokenSchema
);