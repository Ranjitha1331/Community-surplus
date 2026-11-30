const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// Registration
router.post("/register", async (req, res) => {
    try {
        const { name, email, password, phone, location } = req.body;

        if (typeof name !== "string" || !name.trim() || typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            typeof password !== "string" || password.length < 8)
            return res.status(400).json({ message: "Invalid details" });

        const hashed = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email: email.trim().toLowerCase(),
            password: hashed,
            phone,
            location
        });

        res.status(201).json({ message: "Registration successful" });
    } catch (err) {
        res.status(err.code === 11000 ? 409 : 500).json({
            message: err.code === 11000 ? "Email already exists" : "Registration failed"
        });
    }
});

// Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== "string" || typeof password !== "string" || !email || !password)
            return res.status(400).json({ message: "Enter email and password" });

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user || !(await bcrypt.compare(password, user.password)))
            return res.status(401).json({ message: "Invalid credentials" });

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                location: user.location
            }
        });
    } catch {
        res.status(500).json({ message: "Login failed" });
    }
});

// View profile
router.get("/me", auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("-password");

        if (!user)
            return res.status(404).json({ message: "User not found" });

        res.json(user);
    } catch {
        res.status(500).json({ message: "Failed to fetch profile" });
    }
});

// Update profile
router.put("/me", auth, async (req, res) => {
    try {
        const { name, phone, location } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, phone, location },
            { returnDocument: "after", runValidators: true }
        ).select("-password");

        if (!user)
            return res.status(404).json({ message: "User not found" });

        res.json(user);
    } catch {
        res.status(400).json({ message: "Profile update failed" });
    }
});

module.exports = router;
