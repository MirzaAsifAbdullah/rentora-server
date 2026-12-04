import { rentalsCollection } from "../config/db.js";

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

export async function getCustomerRentals(req, res) {
  try {
    const customerEmail = String(req.user?.email || "").trim().toLowerCase();

    if (!customerEmail) {
      return res.status(401).send({ message: "Unauthorized!" });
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
