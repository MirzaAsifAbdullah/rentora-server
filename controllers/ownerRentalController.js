import { rentalsCollection } from "../config/db.js";
import { parseObjectId } from "../utils/helpers.js";
import { isRequesterOwner } from "../utils/ownerGuard.js";

// An owner may only confirm, complete or cancel a booking; payment status is webhook-only.
const OWNER_RENTAL_STATUSES = ["confirmed", "completed", "cancelled"];

function toOwnerRental(rental) {
  return {
    _id: String(rental._id),
    equipmentId: rental.equipmentId ?? "",
    equipmentName: rental.equipmentName || "",
    customerName: rental.customerName || "",
    customerEmail: rental.customerEmail || "",
    phone: rental.phone || "",
    address: rental.address || "",
    instructions: rental.instructions || "",
    startDate: rental.startDate ?? "",
    endDate: rental.endDate ?? "",
    days: rental.days ?? 0,
    quantity: rental.quantity ?? 1,
    totalPrice: Number(rental.totalPrice) || 0,
    currency: rental.currency || "usd",
    paymentStatus: rental.paymentStatus || "pending",
    rentalStatus: rental.rentalStatus || "pending",
    createdAt: rental.createdAt ?? null,
  };
}

export async function getOwnerRentals(req, res) {
  try {
    const ownerEmail = String(req.query.ownerEmail || "").trim();

    if (!ownerEmail) {
      return res.status(400).send({ message: "Owner email is required" });
    }

    const rentals = await rentalsCollection
      .find({ ownerEmail })
      .sort({ createdAt: -1 })
      .toArray();

    res.send(rentals.map(toOwnerRental));
  } catch (error) {
    res.status(500).send({ message: "Failed to get your rentals" });
  }
}

export async function changeOwnerRentalStatus(req, res) {
  try {
    const { rentalStatus, ownerEmail } = req.body;

    if (!(await isRequesterOwner(ownerEmail))) {
      return res
        .status(403)
        .send({ message: "Only owner accounts can change rental status." });
    }

    if (!OWNER_RENTAL_STATUSES.includes(rentalStatus)) {
      return res.status(400).send({
        message: "Invalid rental status. Use confirmed, completed or cancelled.",
      });
    }

    const objectId = parseObjectId(req.params.id);

    if (!objectId) {
      return res.status(400).send({ message: "Invalid rental ID" });
    }

    const result = await rentalsCollection.updateOne(
      { _id: objectId, ownerEmail },
      { $set: { rentalStatus, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({
        message: "Rental not found for this owner",
      });
    }

    const rental = await rentalsCollection.findOne({ _id: objectId });

    res.send(toOwnerRental(rental));
  } catch (error) {
    res.status(500).send({ message: "Failed to change the rental status" });
  }
}
