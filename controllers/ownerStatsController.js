import {
  equipmentsCollection,
  rentalsCollection,
  usersCollection,
} from "../config/db.js";

export async function getOwnerStats(req, res) {
  try {
    const ownerEmail = String(req.query.ownerEmail || "").trim();

    if (!ownerEmail) {
      return res.status(400).send({ message: "ownerEmail is required." });
    }

    // TEMPORARY guard until verifyToken/verifyOwner are mounted: re-check the role in MongoDB so only owner accounts can read earnings.
    const requester = await usersCollection.findOne({
      email: ownerEmail,
      role: "owner",
    });

    if (!requester) {
      return res
        .status(403)
        .send({ message: "Only owner accounts can view earnings stats." });
    }

    // Money from paid bookings only — the Stripe webhook is the source of truth for "paid".
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [revenue] = await rentalsCollection
      .aggregate([
        { $match: { ownerEmail, paymentStatus: "paid" } },
        {
          $group: {
            _id: null,
            allTimeAmount: { $sum: "$totalPrice" },
            allTimeCount: { $sum: 1 },
            todayAmount: {
              $sum: {
                $cond: [
                  { $gte: ["$createdAt", startOfToday] },
                  "$totalPrice",
                  0,
                ],
              },
            },
            todayCount: {
              $sum: {
                $cond: [{ $gte: ["$createdAt", startOfToday] }, 1, 0],
              },
            },
          },
        },
      ])
      .toArray();

    const totals = revenue || {
      allTimeAmount: 0,
      allTimeCount: 0,
      todayAmount: 0,
      todayCount: 0,
    };

    // Live = approved listings, pending = waiting for admin review; both are shown in one card.
    const postRows = await equipmentsCollection
      .aggregate([
        { $match: { ownerEmail, status: { $in: ["approved", "pending"] } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ])
      .toArray();

    let liveCount = 0;
    let pendingCount = 0;

    for (const row of postRows) {
      if (row._id === "approved") {
        liveCount = row.count;
      } else if (row._id === "pending") {
        pendingCount = row.count;
      }
    }

    res.send({
      todayAmount: Number(totals.todayAmount) || 0,
      todayCount: totals.todayCount || 0,
      allTimeAmount: Number(totals.allTimeAmount) || 0,
      allTimeCount: totals.allTimeCount || 0,
      liveCount,
      pendingCount,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
}
