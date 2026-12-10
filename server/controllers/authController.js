const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const BlacklistedToken = require("../models/BlacklistedToken");

exports.registerUser = async (req, res) => {

    try {

        const { name, email, password } = req.body;

        // Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json("User already exists");
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);

        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Generate JWT
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        res.status(201).json({
            message: "User registered successfully",
            token
        });

    } catch (error) {

        res.status(500).json(error.message);

    }
};

exports.loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json("Invalid credentials");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json("Invalid credentials");
        }

        const accessToken = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        const refreshToken = jwt.sign(
            {
                id: user._id
            },
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: "7d" }
        );
        user.refreshToken = refreshToken;

await user.save();

        res.json({
            message: "Login successful",
            accessToken,
            refreshToken
        });

    } catch (error) {

        res.status(500).json(error.message);

    }
};

exports.refreshTokenHandler = async (req, res) => {

    const { refreshToken } = req.body;

    if (!refreshToken)
        return res.status(401).json("Refresh token required");

    try {
        // Prevent replay attacks using revoked tokens (RFC 9700 Token Family Revocation)
        const isBlacklisted = await BlacklistedToken.findOne({ token: refreshToken });
        if (isBlacklisted) {
            try {
                const replayed = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
                if (replayed?.id) {
                    await User.findByIdAndUpdate(replayed.id, { refreshToken: null });
                }
            } catch {
                // Ignore if expired/malformed during family revocation
            }
            return res.status(403).json("Refresh token has been revoked");
        }

        const decoded = jwt.verify(
            refreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );

        const user = await User.findById(decoded.id);

        if (!user || user.refreshToken !== refreshToken)
            return res.status(403).json("Invalid refresh token");

        const newAccessToken = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        const newRefreshToken = jwt.sign(
            {
                id: user._id
            },
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: "7d" }
        );

        user.refreshToken = newRefreshToken;
        await user.save();

        // Invalidate the used refresh token
        await BlacklistedToken.create({ token: refreshToken });

        res.json({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        });

    } catch {

        res.status(403).json("Invalid refresh token");

    }
};

exports.logoutUser = async (req, res) => {

    const { refreshToken } = req.body;

    if (!refreshToken)
        return res.status(400).json("Refresh token required");

    const user = await User.findOne({ refreshToken });

    if (user) {

        user.refreshToken = null;

        await user.save();

    }

    await BlacklistedToken.create({
        token: refreshToken
    });

    res.json("Logged out successfully");
};