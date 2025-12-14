const express = require("express");
const router = express.Router();
const authController = require("../controller/auth");
const { loginCheck, isAuth, isAdmin } = require("../middleware/auth");

// Signup & Signin
router.post("/signup", authController.postSignup);
router.post("/signin", authController.postSignin);

// Check if user is admin
router.post("/isadmin", loginCheck, isAdmin, authController.isAdmin);

// Get all users (admin only)
router.get("/users", loginCheck, isAdmin, authController.allUser);

// Example route: user accessing their own info
router.post("/user", loginCheck, isAuth, authController.allUser);

module.exports = router;
