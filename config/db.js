import { MongoClient } from "mongodb";

if (!process.env.MONGODB_URI) {
  console.error(
    "[startup] MONGODB_URI is missing. Add the same connection string the Next.js app uses."
  );
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();

export const db = client.db("rentora");
export const equipmentsCollection = db.collection("equipments");
export const rentalsCollection = db.collection("rentals");
export const wishlistCollection = db.collection("wishlist");
// Owned by Better Auth (singular "user"); only ever touch the role field from here.
export const usersCollection = db.collection("user");



// Indexes are built on boot; the unique index is what makes webhook retries safe.
try {
  await rentalsCollection.createIndex(
    { stripeSessionId: 1 },
    { unique: true, name: "unique_stripe_session" }
  );
  await rentalsCollection.createIndex(
    {
      equipmentId: 1,
      paymentStatus: 1,
      rentalStatus: 1,
      startDate: 1,
      endDate: 1,
    },
    { name: "equipment_date_availability" }
  );
  console.log("[startup] Rentals indexes ready");
} catch (error) {
  console.error("[startup] Could not create rentals indexes:", error.message);
}

// One wishlist row per user and equipment.
try {
  await wishlistCollection.createIndex(
    { userEmail: 1, equipmentId: 1 },
    { unique: true, name: "unique_user_equipment" }
  );
  console.log("[startup] Wishlist indexes ready");
} catch (error) {
  console.error("[startup] Could not create wishlist indexes:", error.message);
}
