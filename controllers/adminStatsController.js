import { rentalsCollection, usersCollection } from "../config/db.js";
import { isRequesterAdmin } from "../utils/adminGuard.js";

export async function getAdminStats(req, res) {
  try {
    if (!(await isRequesterAdmin(req.query.adminEmail))) {
      return res
        .status(403)
        .send({ message: "Only admin accounts can view platform stats." });
    }

    // Older documents may have no role at all; Better Auth defaults those to customer, so they count as customers here.
    const roleRows = await usersCollection
      .aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }])
      .toArray();

    let customers = 0;
    let owners = 0;
    let admins = 0;

    for (const row of roleRows) {
      const role = row._id || "customer";

      if (role === "owner") {
        owners += row.count;
      } else if (role === "admin") {
        admins += row.count;
      } else {
        customers += row.count;
      }
    }

    // Money from paid bookings only — the Stripe webhook is the source of truth for "paid".
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [transactions] = await rentalsCollection
      .aggregate([
        { $match: { paymentStatus: "paid" } },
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

    const totals = transactions || {
      allTimeAmount: 0,
      allTimeCount: 0,
      todayAmount: 0,
      todayCount: 0,
    };

    res.send({
      customers,
      owners,
      admins,
      todayAmount: Number(totals.todayAmount) || 0,
      todayCount: totals.todayCount || 0,
      allTimeAmount: Number(totals.allTimeAmount) || 0,
      allTimeCount: totals.allTimeCount || 0,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
}
