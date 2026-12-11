import express, { Router } from "express";
import { stripeWebhook } from "../controllers/stripeController.js";


const webhookRouter = Router();

webhookRouter.post(
  "/stripe-webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

export default webhookRouter;
