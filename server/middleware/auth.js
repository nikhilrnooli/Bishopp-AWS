const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/keys");
const userModel = require("../models/users");

// Verify token and attach user details
exports.loginCheck = (req, res, next) => {
  try {
    let token = req.headers.authorization;
    if (!token) return res.status(401).json({ error: "Login required" });

    token = token.replace("Bearer ", "");
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userDetails = decoded; // { _id, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

// Ensure the user is accessing their own data
exports.isAuth = (req, res, next) => {
  const { loggedInUserId } = req.body;
  if (!loggedInUserId || loggedInUserId !== req.userDetails._id) {
    return res.status(403).json({ error: "You are not authorized" });
  }
  next();
};

// Ensure the user is an admin
exports.isAdmin = (req, res, next) => {
  if (req.userDetails.role !== 1) {
    return res.status(403).json({ error: "Admin access only" });
  }
  next();
};
