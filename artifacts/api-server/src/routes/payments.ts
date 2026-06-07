import { Router } from "express";
import Stripe from "stripe";
import { db, bookingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreatePaymentIntentBody } from "@workspace/api-zod";
import { logger } from "../lib/logger.js";

const router = Router();

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, { apiVersion: "2025-05-28.basil" });
}

router.post("/create-intent", async (req, res) => {
  const parsed = CreatePaymentIntentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const stripe = getStripe();
  if (!stripe) {
    res.status(503).json({ error: "Stripe is not configured. Set STRIPE_SECRET_KEY." });
    return;
  }

  const { amount, bookingId, currency } = parsed.data;
  const amountCents = Math.round(amount * 100);

  try {
    const intent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: currency ?? "gbp",
      metadata: { bookingId: String(bookingId) },
    });

    res.json({ clientSecret: intent.client_secret, paymentIntentId: intent.id });
  } catch (err: unknown) {
    logger.error({ err }, "Stripe create-intent failed");
    res.status(500).json({ error: "Failed to create payment intent" });
  }
});

router.post("/webhook", async (req, res) => {
  const stripe = getStripe();
  if (!stripe) {
    res.status(200).end();
    return;
  }

  const sig = req.headers["stripe-signature"] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;
  try {
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(req.body as Buffer, sig, webhookSecret);
    } else {
      event = req.body as Stripe.Event;
    }
  } catch (err) {
    logger.error({ err }, "Stripe webhook signature verification failed");
    res.status(400).json({ error: "Webhook signature verification failed" });
    return;
  }

  if (event.type === "payment_intent.succeeded") {
    const pi = event.data.object as Stripe.PaymentIntent;
    const bookingId = pi.metadata?.bookingId ? parseInt(pi.metadata.bookingId, 10) : null;
    if (bookingId) {
      await db
        .update(bookingsTable)
        .set({ status: "confirmed", stripePaymentIntentId: pi.id })
        .where(eq(bookingsTable.id, bookingId));
    }
  }

  res.json({ received: true });
});

export default router;
