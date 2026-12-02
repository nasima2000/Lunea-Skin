const jwt = require("jsonwebtoken");
const {
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_OPTIONS,
} = require("../authCookie");

// Authentication Middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length)
      : null;
  const token = bearerToken || req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    return res.status(401).json({
      message: "Access denied. Token is required.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.clearCookie(AUTH_COOKIE_NAME, AUTH_COOKIE_OPTIONS);
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

module.exports = authMiddleware;