import { usersCollection } from "../config/db.js";

/* TEMPORARY signed-in check until verifyToken is mounted: the caller passes the email and we confirm the account exists. */
export async function isRequesterUser(email) {
  if (typeof email !== "string" || email.trim() === "") {
    return false;
  }

  const user = await usersCollection.findOne({
    email: email.trim(),
  });

  return Boolean(user);
}
