const jwt = require("jsonwebtoken");
const User = require("../models/User");

const COOKIE_NAME = "devguru_token";

const getJwtSecret = () =>
  (process.env.JWT_SECRET || "devguru_agarbatti_fallback_jwt_secret").trim();

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
});

const signAuthToken = (user) =>
  jwt.sign(
    {
      id: String(user._id),
      email: user.email,
      role: user.role || "Customer",
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );

const setAuthCookie = (res, user) => {
  const token = signAuthToken(user);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  return token;
};

const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
};

const extractToken = (req) => {
  const cookieToken = req.cookies?.[COOKIE_NAME];
  if (cookieToken && typeof cookieToken === "string") return cookieToken.trim();

  const authHeader = req.headers?.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return "";
};

const requireAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please sign in first.",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || !decoded.id) {
      clearAuthCookie(res);
      return res.status(401).json({
        success: false,
        message: "Session expired. Please sign in again.",
      });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      clearAuthCookie(res);
      return res.status(401).json({
        success: false,
        message: "Account not found. Please sign in again.",
      });
    }
    if (user.status === "Blocked") {
      clearAuthCookie(res);
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact support.",
      });
    }

    req.user = user;
    return next();
  } catch {
    clearAuthCookie(res);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session. Please sign in again.",
    });
  }
};

module.exports = {
  COOKIE_NAME,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
};
