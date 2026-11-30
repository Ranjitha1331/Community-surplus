
const mongoose = require("mongoose");

const borrowRequestSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true
    },

    borrower: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: [
        "pending",
        "approved",
        "rejected",
        "returned"
      ],
      default: "pending"
    },

    requestedAt: {
      type: Date,
      default: Date.now
    },

    approvedAt: {
      type: Date,
      default: null
    },

    returnedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

borrowRequestSchema.index(
  { item: 1, borrower: 1 },
  {
    unique: true,
    name: "unique_active_borrower_item_request",
    partialFilterExpression: { status: { $in: ["pending", "approved"] } }
  }
);

module.exports = mongoose.model(
  "BorrowRequest",
  borrowRequestSchema
);
