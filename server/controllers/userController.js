const User = require("../models/user");

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select("-password -refreshToken");
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch users" });
    }
};

exports.updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!["user", "manager", "admin"].includes(role)) {
            return res.status(400).json({ error: "Invalid role specified" });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Prevent admin from accidentally demoting themselves
        if (user._id.toString() === req.user.id && role !== "admin") {
             return res.status(400).json({ error: "You cannot demote yourself. Another admin must do it." });
        }

        user.role = role;
        await user.save();

        res.status(200).json({ message: "Role updated successfully", user: { _id: user._id, role: user.role, email: user.email }});
    } catch (error) {
        res.status(500).json({ error: "Failed to update role" });
    }
};
