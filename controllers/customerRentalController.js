import { rentalsCollection } from "../config/db.js";
import { isRequesterUser } from "../utils/userGuard.js";

function toCustomerRental(rental) {
  return {
    _id: String(rental._id),
    equipmentId: rental.equipmentId ?? "",
    equipmentName: rental.equipmentName || "",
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

// A customer sees only the bookings stored against their own email; the Next server action supplies it from the session.
export async function getCustomerRentals(req, res) {
  try {
    const customerEmail = String(req.query.customerEmail || "").trim();

    if (!customerEmail) {
      return res.status(400).send({ message: "Customer email is required" });
    }

    if (!(await isRequesterUser(customerEmail))) {
      return res
        .status(403)
        .send({ message: "Only signed-in customers can view their rentals." });
    }

    const rentals = await rentalsCollection
      .find({ customerEmail })
      .sort({ createdAt: -1 })
      .toArray();

    res.send(rentals.map(toCustomerRental));
  } catch (error) {
    res.status(500).send({ message: "Failed to get your rentals" });
  }
}
