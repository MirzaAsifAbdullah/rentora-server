import express, { Router } from "express";
import { stripeWebhook } from "../controllers/stripeController.js";

// Mounted before express.json() in index.js, so this route needs express.raw() to verify Stripe's signature.
const webhookRouter = Router();

// STRIPE WEBHOOK
webhookRouter.post(
  "/stripe-webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

export default webhookRouter;
