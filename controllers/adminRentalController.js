import { rentalsCollection, usersCollection } from "../config/db.js";
import { parseObjectId } from "../utils/helpers.js";
import { isRequesterAdmin } from "../utils/adminGuard.js";

// Booking statuses an admin may assign; `paymentStatus` is deliberately absent — only the Stripe webhook may write it.
const ALLOWED_RENTAL_STATUSES = [
  "pending",
  "confirmed",
  "active",
  "completed",
  "cancelled",
];

function toPublicRental(rental, people) {
  const owner = rental.ownerEmail ? people.get(rental.ownerEmail) : null;
  const customer = rental.customerEmail ? people.get(rental.customerEmail) : null;

  return {
    _id: String(rental._id),
    equipmentId: rental.equipmentId ?? "",
    equipmentName: rental.equipmentName ?? "",
    customerName: rental.customerName || customer?.name || "",
    customerEmail: rental.customerEmail || "",
    customerImage: customer?.image || "",
    ownerName: owner?.name || "",
    ownerEmail: rental.ownerEmail || "",
    ownerImage: owner?.image || "",
    startDate: rental.startDate ?? "",
    endDate: rental.endDate ?? "",
    days: rental.days ?? 0,
    quantity: rental.quantity ?? 1,
    unitPrice: rental.unitPrice ?? null,
    totalPrice: Number(rental.totalPrice) || 0,
    currency: rental.currency || "usd",
    paymentStatus: rental.paymentStatus || "pending",
    rentalStatus: rental.rentalStatus || "pending",
    availabilityConflict: Boolean(rental.availabilityConflict),
    createdAt: rental.createdAt ?? null,
  };
}

/** Loads the customer/owner accounts for a batch of rentals in one query. */
async function loadPeople(rentals) {
  const emails = [
    ...new Set(
      rentals.flatMap((rental) => [rental.ownerEmail, rental.customerEmail])
    ),
  ].filter(Boolean);

  if (emails.length === 0) {
    return new Map();
  }

  const users = await usersCollection
    .find({ email: { $in: emails } })
    .project({ email: 1, name: 1, image: 1 })
    .toArray();

  return new Map(users.map((user) => [user.email, user]));
}

export async function getAllRentalsForAdmin(req, res) {
  try {
    if (!(await isRequesterAdmin(req.query.adminEmail))) {
      return res
        .status(403)
        .send({ message: "Only admin accounts can view all rentals." });
    }

    const rentals = await rentalsCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const people = await loadPeople(rentals);

    res.send(rentals.map((rental) => toPublicRental(rental, people)));
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
}

// Cancelling releases the reserved units because availability ignores cancelled rentals; payment status is never touched here.
export async function changeRentalStatus(req, res) {
  try {
    const { rentalStatus, adminEmail } = req.body;

    if (!(await isRequesterAdmin(adminEmail))) {
      return res
        .status(403)
        .send({ message: "Only admin accounts can change rental status." });
    }

    if (!ALLOWED_RENTAL_STATUSES.includes(rentalStatus)) {
      return res.status(400).send({
        message:
          "Invalid rental status. Use pending, confirmed, active, completed or cancelled.",
      });
    }

    const objectId = parseObjectId(req.params.id);

    if (!objectId) {
      return res.status(400).send({ message: "Invalid rental ID" });
    }

    const result = await rentalsCollection.updateOne(
      { _id: objectId },
      { $set: { rentalStatus, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Rental not found" });
    }

    const rental = await rentalsCollection.findOne({ _id: objectId });
    const people = await loadPeople([rental]);

    res.send(toPublicRental(rental, people));
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
}
