import { equipmentsCollection, wishlistCollection } from "../config/db.js";
import { normalizeEquipment, parseObjectId } from "../utils/helpers.js";
import { isRequesterUser } from "../utils/userGuard.js";

function toWishlistItem(entry, equipment) {
  return {
    _id: String(entry._id),
    equipmentId: entry.equipmentId,
    createdAt: entry.createdAt ?? null,
    equipment: normalizeEquipment(equipment),
  };
}

export async function addToWishlist(req, res) {
  try {
    const userEmail = String(req.body?.userEmail || "").trim();
    const equipmentId = String(req.body?.equipmentId || "").trim();

    if (!userEmail || !equipmentId) {
      return res
        .status(400)
        .send({ message: "userEmail and equipmentId are required." });
    }

    if (!(await isRequesterUser(userEmail))) {
      return res.status(403).send({ message: "Please sign in to use the wishlist." });
    }

    const objectId = parseObjectId(equipmentId);

    if (!objectId) {
      return res.status(400).send({ message: "Invalid equipment ID." });
    }

    const equipment = await equipmentsCollection.findOne({ _id: objectId });

    if (!equipment) {
      return res.status(404).send({ message: "Equipment not found." });
    }

    const existing = await wishlistCollection.findOne({ userEmail, equipmentId });

    if (existing) {
      return res
        .status(409)
        .send({ message: "This equipment is already in your wishlist." });
    }

    const entry = { userEmail, equipmentId, createdAt: new Date() };
    const result = await wishlistCollection.insertOne(entry);

    res.status(201).send({
      _id: String(result.insertedId),
      equipmentId,
      createdAt: entry.createdAt,
    });
  } catch (error) {
    // The unique index also blocks duplicates when two requests race.
    if (error?.code === 11000) {
      return res
        .status(409)
        .send({ message: "This equipment is already in your wishlist." });
    }

    res.status(500).send({ message: "Failed to add to wishlist." });
  }
}

export async function getWishlist(req, res) {
  try {
    const userEmail = String(req.params.email || "").trim();

    if (!userEmail) {
      return res.status(400).send({ message: "User email is required." });
    }

    if (!(await isRequesterUser(userEmail))) {
      return res.status(403).send({ message: "Please sign in to use the wishlist." });
    }

    const entries = await wishlistCollection
      .find({ userEmail })
      .sort({ createdAt: -1 })
      .toArray();

    if (entries.length === 0) {
      return res.send([]);
    }

    const equipmentIds = entries
      .map((entry) => parseObjectId(entry.equipmentId))
      .filter(Boolean);

    // Only approved listings are reachable from the public marketplace.
    const equipments = await equipmentsCollection
      .find({ _id: { $in: equipmentIds }, status: "approved" })
      .toArray();

    const equipmentById = new Map(
      equipments.map((equipment) => [String(equipment._id), equipment])
    );

    const items = entries
      .map((entry) => {
        const equipment = equipmentById.get(entry.equipmentId);

        return equipment ? toWishlistItem(entry, equipment) : null;
      })
      .filter(Boolean);

    res.send(items);
  } catch (error) {
    res.status(500).send({ message: "Failed to get the wishlist." });
  }
}

export async function removeFromWishlist(req, res) {
  try {
    const userEmail = String(req.query.userEmail || "").trim();
    const objectId = parseObjectId(req.params.id);

    if (!userEmail) {
      return res.status(400).send({ message: "User email is required." });
    }

    if (!objectId) {
      return res.status(400).send({ message: "Invalid wishlist ID." });
    }

    if (!(await isRequesterUser(userEmail))) {
      return res.status(403).send({ message: "Please sign in to use the wishlist." });
    }

    // The email filter stops a user from deleting someone else's wishlist row.
    const result = await wishlistCollection.deleteOne({
      _id: objectId,
      userEmail,
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Wishlist item not found." });
    }

    res.send({ message: "Removed from wishlist." });
  } catch (error) {
    res.status(500).send({ message: "Failed to remove the wishlist item." });
  }
}
