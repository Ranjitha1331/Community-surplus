const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const User = require("./models/User");
const BorrowRequest = require("./models/BorrowRequest");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/items", require("./routes/itemRoutes"));
app.use("/api/borrow", require("./routes/borrowRoutes"));

app.get("/", (req, res) => {
    res.send("Community Surplus Backend is running!");
});

const PORT = process.env.PORT || 5000;

async function start() {
    if (!process.env.MONGO_URI || !/^mongodb(?:\+srv)?:\/\//.test(process.env.MONGO_URI))
        throw new Error("Set MONGO_URI in backend/.env to a valid MongoDB connection string.");
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
        throw new Error("Set JWT_SECRET in backend/.env to a random value of at least 32 characters.");

    await mongoose.connect(process.env.MONGO_URI);
    await Promise.all([User.createIndexes(), BorrowRequest.createIndexes()]);
    console.log("MongoDB connected and required indexes are ready.");
    app.listen(PORT, "127.0.0.1", () => {
        console.log(`Server running at http://127.0.0.1:${PORT}`);
    });
}

start().catch(error => {
    console.error(`Backend startup failed: ${error.message}`);
    process.exitCode = 1;
});
