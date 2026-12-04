import { rentalsCollection, usersCollection } from "../config/db.js";

export async function getAdminStats(req, res) {
  try {
    const roleRows = await usersCollection
      .aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }])
      .toArray();

    let customers = 0;
    let owners = 0;
    let admins = 0;

    for (const row of roleRows) {
      const role = row._id || "customer";

      if (role === "owner") owners += row.count;
      else if (role === "admin") admins += row.count;
      else customers += row.count;
    }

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
              $sum: { $cond: [{ $gte: ["$createdAt", startOfToday] }, "$totalPrice", 0] },
            },
            todayCount: {
              $sum: { $cond: [{ $gte: ["$createdAt", startOfToday] }, 1, 0] },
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
