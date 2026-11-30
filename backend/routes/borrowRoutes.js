
const express = require("express");
const mongoose = require("mongoose");

const Item = require("../models/Item");
const BorrowRequest = require("../models/BorrowRequest");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// Request to borrow an item
router.post("/:itemId", auth, async (req, res) => {
    try {
        const { itemId } = req.params;

        if (!mongoose.isValidObjectId(itemId))
            return res.status(400).json({ message: "Invalid item ID" });

        const item = await Item.findById(itemId);

        if (!item)
            return res.status(404).json({ message: "Item not found" });

        if (!item.available)
            return res.status(400).json({ message: "Item is unavailable" });

        if (item.owner.toString() === req.user.id)
            return res.status(400).json({ message: "You cannot borrow your own item" });

        const existing = await BorrowRequest.findOne({
            item: itemId,
            borrower: req.user.id,
            status: { $in: ["pending", "approved"] }
        });

        if (existing)
            return res.status(409).json({ message: "You already have an active request" });

        const request = await BorrowRequest.create({
            item: itemId,
            borrower: req.user.id,
            owner: item.owner
        });

        res.status(201).json({
            message: "Borrow request submitted",
            request
        });
    } catch (error) {
        if (error.code === 11000)
            return res.status(409).json({ message: "You already have an active request" });
        res.status(500).json({ message: "Failed to create request" });
    }
});

// View my borrowing requests
router.get("/mine", auth, async (req, res) => {
    try {
        const requests = await BorrowRequest.find({
            borrower: req.user.id
        })
        .populate("item")
        .populate("owner", "name email");

        res.json(requests);
    } catch {
        res.status(500).json({ message: "Failed to fetch requests" });
    }
});

// View requests received for my items
router.get("/owner", auth, async (req, res) => {
    try {
        const requests = await BorrowRequest.find({
            owner: req.user.id
        })
        .populate("item")
        .populate("borrower", "name email");

        res.json(requests);
    } catch {
        res.status(500).json({ message: "Failed to fetch requests" });
    }
});

// Approve or reject a request
router.patch("/:requestId/respond", auth, async (req, res) => {
    try {
        const { requestId } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(requestId))
            return res.status(400).json({ message: "Invalid request ID" });

        if (!["approved", "rejected"].includes(status))
            return res.status(400).json({ message: "Invalid response" });

        const request = await BorrowRequest.findOne({
            _id: requestId,
            owner: req.user.id,
            status: "pending"
        });

        if (!request)
            return res.status(404).json({
                message: "Request not found or already handled"
            });

        if (status === "approved") {
            const item = await Item.findOneAndUpdate(
                {
                    _id: request.item,
                    owner: req.user.id,
                    available: true
                },
                { available: false },
                { returnDocument: "after" }
            );

            if (!item)
                return res.status(409).json({
                    message: "Item is no longer available"
                });

            const updated = await BorrowRequest.findOneAndUpdate(
                { _id: requestId, owner: req.user.id, status: "pending" },
                { status: "approved", approvedAt: new Date() },
                { returnDocument: "after" }
            );

            if (!updated) {
                await Item.findByIdAndUpdate(item._id, {
                    available: true
                });

                return res.status(409).json({
                    message: "Request was already handled"
                });
            }

            await BorrowRequest.updateMany(
                { item: request.item, _id: { $ne: request._id }, status: "pending" },
                { status: "rejected" }
            );

            return res.json({
                message: "Borrow request approved",
                request: updated
            });
        }

        request.status = "rejected";
        await request.save();

        res.json({
            message: "Borrow request rejected",
            request
        });
    } catch {
        res.status(500).json({ message: "Failed to respond to request" });
    }
});

// Confirm that an approved item has been returned
router.patch("/:requestId/return", auth, async (req, res) => {
    try {
        const { requestId } = req.params;

        if (!mongoose.isValidObjectId(requestId))
            return res.status(400).json({ message: "Invalid request ID" });

        const request = await BorrowRequest.findOneAndUpdate(
            {
                _id: requestId,
                owner: req.user.id,
                status: "approved"
            },
            {
                status: "returned",
                returnedAt: new Date()
            },
            { returnDocument: "after" }
        );

        if (!request)
            return res.status(404).json({
                message: "Active borrowing request not found"
            });

        const item = await Item.findOneAndUpdate(
            { _id: request.item, owner: req.user.id, available: false },
            { available: true },
            { returnDocument: "after" }
        );

        if (!item) {
            await BorrowRequest.findOneAndUpdate(
                { _id: request._id, status: "returned" },
                { $set: { status: "approved" }, $unset: { returnedAt: 1 } }
            );
            return res.status(409).json({ message: "Item availability could not be updated" });
        }

        res.json({
            message: "Item return confirmed",
            request
        });
    } catch {
        res.status(500).json({ message: "Failed to complete return" });
    }
});

module.exports = router;
