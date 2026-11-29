import { usersCollection } from "../config/db.js";
import { parseObjectId } from "../utils/helpers.js";

// Roles an account may have. Only these exact values are ever written.
const ALLOWED_ROLES = ["customer", "owner", "admin"];

/**
 * The `user` collection belongs to Better Auth, so only these safe fields are
 * ever sent to the client (never sessions, accounts or hashes).
 */
function toPublicUser(user) {
  return {
    _id: String(user._id),
    name: user.name ?? "",
    email: user.email ?? "",
    role: user.role ?? "customer",
    image: user.image ?? "",
    createdAt: user.createdAt ?? null,
  };
}

/**
 * TEMPORARY admin check until the `verifyToken` + `verifyAdmin` middleware is
 * mounted: the caller passes its own email (taken from the Better Auth session
 * by the Next.js server action, never typed in the browser) and we re-check
 * in MongoDB that this account really is an admin. The role is never read
 * from the request body.
 */
async function isRequesterAdmin(adminEmail) {
  if (typeof adminEmail !== "string" || adminEmail.trim() === "") {
    return false;
  }

  const admin = await usersCollection.findOne({
    email: adminEmail.trim(),
    role: "admin",
  });

  return Boolean(admin);
}

// GET /all-users?adminEmail=... — full user list for the admin dashboard
export async function getAllUsers(req, res) {
  try {
    if (!(await isRequesterAdmin(req.query.adminEmail))) {
      return res
        .status(403)
        .send({ message: "Only admin accounts can view all users." });
    }

    // No pagination on purpose: the admin screen shows everybody at once.
    const users = await usersCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    res.send(users.map(toPublicUser));
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
}

// PATCH /all-users/:id/role   body: { role, adminEmail }
export async function changeUserRole(req, res) {
  try {
    const { role, adminEmail } = req.body;
    const requesterEmail =
      typeof adminEmail === "string" ? adminEmail.trim() : "";

    if (!(await isRequesterAdmin(requesterEmail))) {
      return res
        .status(403)
        .send({ message: "Only admin accounts can change roles." });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res
        .status(400)
        .send({ message: "Invalid role. Use customer, owner or admin." });
    }

    const _id = parseObjectId(req.params.id);

    if (!_id) {
      return res.status(400).send({ message: "Invalid user ID" });
    }

    const user = await usersCollection.findOne({ _id });

    if (!user) {
      return res.status(404).send({ message: "User not found" });
    }

    // Nobody may change their own role — a slip could demote the last admin
    // out of the dashboard with nobody left to promote them back.
    if (user.email === requesterEmail) {
      return res
        .status(400)
        .send({ message: "You cannot change your own role." });
    }

    await usersCollection.updateOne({ _id }, { $set: { role } });

    const updated = await usersCollection.findOne({ _id });

    res.send(toPublicUser(updated));
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
}
