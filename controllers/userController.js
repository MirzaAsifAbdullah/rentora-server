import { usersCollection } from "../config/db.js";
import { parseObjectId } from "../utils/helpers.js";
import { isRequesterAdmin } from "../utils/adminGuard.js";

// Roles an account may have. Only these exact values are ever written.
const ALLOWED_ROLES = ["customer", "owner", "admin"];

/* Only these safe fields are ever sent to the client; sessions and hashes never leave the database. */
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

    // Nobody may change their own role; a slip could demote the last admin out of the dashboard.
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
