const AUTH_COOKIE_NAME = "token";
const AUTH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const sameSite = process.env.AUTH_COOKIE_SAME_SITE || "lax";

const AUTH_COOKIE_OPTIONS = Object.freeze({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production" || sameSite.toLowerCase() === "none",
  sameSite,
  path: "/",
});

module.exports = {
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_MAX_AGE,
  AUTH_COOKIE_OPTIONS,
};
