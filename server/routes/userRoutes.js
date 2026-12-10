const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { getAllUsers, updateUserRole } = require("../controllers/userController");

// Only admins can access these routes
router.use(authMiddleware);
router.use(roleMiddleware("admin"));

router.get("/", getAllUsers);
router.put("/:id/role", updateUserRole);

module.exports = router;
