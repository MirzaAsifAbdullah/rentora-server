import { usersCollection } from "../config/db.js";

const ALLOWED_ROLES = new Set(["customer", "owner", "admin"]);

/* Ensures req.user exists (from verifyToken) and loads the authoritative role from MongoDB. */
export function verifyRole(...allowedRoles) {
  const allowed = new Set(
    allowedRoles
      .flat()
      .map((r) => String(r || "").trim())
      .filter((r) => ALLOWED_ROLES.has(r))
  );

  return async function roleGuard(req, res, next) {
    try {
      if (!req.user || typeof req.user.email !== "string" || !req.user.email.trim()) {
        return res.status(401).json({ success: false, message: "Unauthorized!" });
      }

      const email = req.user.email.trim().toLowerCase();
      const dbUser = await usersCollection.findOne({ email });

      if (!dbUser) {
        return res.status(401).json({ success: false, message: "Unauthorized!" });
      }

      const role = String(dbUser.role || "customer").trim();

      if (!ALLOWED_ROLES.has(role)) {
        // return res.status(403).json({ success: false, message: "Forbidden!" });
      }

      if (allowed.size > 0 && !allowed.has(role)) {
        return res.status(403).json({ success: false, message: "Forbidden!" });
      }

      req.user.role = role;
      req.user.id = dbUser._id ? String(dbUser._id) : req.user.id;
      req.user.dbUser = dbUser;

      return next();
    } catch (error) {
      console.error("Role verification failed:", error.message);
      return res.status(500).json({ success: false, message: "Server error." });
    }
  };
}

export default verifyRole;
