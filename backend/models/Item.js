const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: String,
    category: String,
    condition: String,
    deposit: { type: Number, default: 0, min: 0 },
    image: String,
    emoji: { type: String, default: "📦" },
    location: String,
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    available: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("Item", itemSchema);