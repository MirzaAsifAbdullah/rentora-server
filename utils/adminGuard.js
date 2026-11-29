import { usersCollection } from "../config/db.js";

/* TEMPORARY admin check until verifyToken/verifyAdmin are mounted: the caller passes the admin's email and we re-check the role in MongoDB. */
export async function isRequesterAdmin(adminEmail) {
  if (typeof adminEmail !== "string" || adminEmail.trim() === "") {
    return false;
  }

  const admin = await usersCollection.findOne({
    email: adminEmail.trim(),
    role: "admin",
  });

  return Boolean(admin);
}
