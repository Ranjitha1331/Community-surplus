const express = require("express");
const Item = require("../models/Item");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// Add item
router.post("/", auth, async (req, res) => {
    try {
        const { name, description, category, condition,
            deposit, image, location, emoji } = req.body;

        const item = await Item.create({
            name, description, category, condition,
            deposit, image, location, emoji,
            owner: req.user.id
        });

        res.status(201).json(item);
    } catch {
        res.status(400).json({ message: "Failed to add item" });
    }
});

// View, search and filter items
router.get("/", async (req, res) => {
    try {
        const { search, category } = req.query;
        const filter = {};

        if (typeof search === "string" && search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.name = { $regex: safeSearch, $options: "i" };
        }

        if (typeof category === "string" && category)
            filter.category = category;

        res.json(await Item.find(filter).populate("owner", "name"));
    } catch {
        res.status(500).json({ message: "Failed to fetch items" });
    }
});

// View my listings
router.get("/my-listings", auth, async (req, res) => {
    try {
        res.json(await Item.find({ owner: req.user.id }));
    } catch {
        res.status(500).json({ message: "Failed to fetch listings" });
    }
});

// View single item
router.get("/:id", async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate("owner", "name");

        if (!item)
            return res.status(404).json({ message: "Item not found" });

        res.json(item);
    } catch {
        res.status(400).json({ message: "Invalid item ID" });
    }
});

// Edit item
router.put("/:id", auth, async (req, res) => {
    try {
        const { name, description, category, condition,
            deposit, image, location, emoji } = req.body;

        const item = await Item.findOneAndUpdate(
            { _id: req.params.id, owner: req.user.id, available: true },
            { name, description, category, condition,
                deposit, image, location, emoji },
            { new: true, runValidators: true }
        );

        if (!item)
            return res.status(404).json({ message: "Item unavailable or unauthorized" });

        res.json(item);
    } catch {
        res.status(400).json({ message: "Update failed" });
    }
});

// Delete item
router.delete("/:id", auth, async (req, res) => {
    try {
        const item = await Item.findOneAndDelete({
            _id: req.params.id,
            owner: req.user.id,
            available: true
        });

        if (!item)
            return res.status(404).json({ message: "Item unavailable or unauthorized" });

        res.json({ message: "Item deleted successfully" });
    } catch {
        res.status(400).json({ message: "Delete failed" });
    }
});

module.exports = router;