import jwt from "jsonwebtoken";

// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================

export function auth(req, res, next) {
  const authorizationHeader = req.headers.authorization || "";

  try {
    // Extract JWT token from Authorization header
    const token = authorizationHeader.startsWith("Bearer ")
      ? authorizationHeader.slice(7)
      : "";

    // Verify JWT token and attach user information
    req.user = jwt.verify(token, process.env.JWT_SECRET);

    next();
  } catch (error) {
    return res.status(401).json({
      error: "Please sign in",
    });
  }
}

// ============================================
// ROLE-BASED AUTHORIZATION MIDDLEWARE
// ============================================

export const requireRole = (...roles) => {
  return (req, res, next) => {
    // Treat superadmin as admin
    const userRole =
      req.user.role === "superadmin"
        ? "admin"
        : req.user.role;

    // Check whether the user has the required role
    if (!roles.includes(userRole)) {
      return res.status(403).json({
        error: "Forbidden",
      });
    }

    next();
  };
};