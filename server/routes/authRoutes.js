const express = require("express");

const router = express.Router();

const loginLimiter = require("../middleware/rateLimiter");
const authMiddleware = require("../middleware/authMiddleware");

const { body, validationResult } = require("express-validator");

const {
    registerUser,
    loginUser,
    refreshTokenHandler,
    logoutUser
} = require("../controllers/authController");

router.post(

"/register",

body("email").isEmail(),

body("password").isLength({ min: 8 }),

(req, res, next) => {

    const errors = validationResult(req);

    if (!errors.isEmpty())
        return res.status(400).json(errors.array());

    next();

},

registerUser
);
router.post(

"/login",

loginLimiter,

body("email").isEmail(),

body("password").exists(),

(req, res, next) => {

    const errors = validationResult(req);

    if (!errors.isEmpty())
        return res.status(400).json(errors.array());

    next();

},

loginUser
);
router.post("/refresh", refreshTokenHandler);
router.post("/logout", authMiddleware, logoutUser);

module.exports = router;