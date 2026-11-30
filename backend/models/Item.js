const mongoose = require("mongoose");

const categories = [
    "Tools & DIY", "Electronics", "Home & Garden", "Sports & Outdoors",
    "Events & Party", "Kitchen", "Other"
];
const conditions = ["Like new", "Excellent", "Good", "Fair"];

const itemSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: categories },
    condition: { type: String, required: true, enum: conditions },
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
