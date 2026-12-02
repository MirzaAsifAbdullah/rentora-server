import express from "express";
import "dotenv/config";
import cors from "cors";

// Config is imported first: Stripe checks run before the MongoDB connection.
import "./config/stripe.js";
import "./config/db.js";

import webhookRouter from "./routes/stripeRoutes.js";
import rentalRoutes from "./routes/rentalRoutes.js";
import equipmentRoutes from "./routes/equipmentRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import imageRoutes from "./routes/imageRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminStatsRoutes from "./routes/adminStatsRoutes.js";
import ownerStatsRoutes from "./routes/ownerStatsRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());

// STRIPE WEBHOOK — this route must stay above express.json() or every signature check fails.
app.use(webhookRouter);

// The JSON parser must stay AFTER the webhook route above.
app.use(express.json({ limit: "10mb" }));

app.use(rentalRoutes);
app.use(equipmentRoutes);
app.use(searchRoutes);
app.use(imageRoutes);
app.use(userRoutes);
app.use(adminStatsRoutes);
app.use(ownerStatsRoutes);
app.use(wishlistRoutes);

app.get("/", (req, res) => {
  res.send("Rentora server is running!");
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
