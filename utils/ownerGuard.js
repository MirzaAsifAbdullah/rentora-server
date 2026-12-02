import { usersCollection } from "../config/db.js";

/* TEMPORARY owner check until verifyToken/verifyOwner are mounted: the caller passes the owner's email and we re-check the role in MongoDB. */
export async function isRequesterOwner(ownerEmail) {
  if (typeof ownerEmail !== "string" || ownerEmail.trim() === "") {
    return false;
  }

  const owner = await usersCollection.findOne({
    email: ownerEmail.trim(),
    role: "owner",
  });

  return Boolean(owner);
}
