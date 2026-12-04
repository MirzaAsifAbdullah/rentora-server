import { usersCollection } from "../config/db.js";
import { parseObjectId } from "../utils/helpers.js";

const ALLOWED_ROLES = ["customer", "owner", "admin"];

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

export async function getAllUsers(req, res) {
  try {
    const users = await usersCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    res.send(users.map(toPublicUser));
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
}

export async function changeUserRole(req, res) {
  try {
    const role = req.body.role;
    const requesterEmail = String(req.user?.email || "").trim().toLowerCase();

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

    if (String(user.email || "").toLowerCase() === requesterEmail) {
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
