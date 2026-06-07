import { Router } from "express";
import { db, bookingsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  GetInactiveCustomersQueryParams,
  SendMarketingReminderBody,
} from "@workspace/api-zod";
import { sendMarketingReminderEmail } from "../lib/email.js";
import { logger } from "../lib/logger.js";

const router = Router();

router.get("/inactive-customers", async (req, res) => {
  const parsed = GetInactiveCustomersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { barberId, weeksInactive = 4 } = parsed.data;

  const conditions = [];
  if (barberId) conditions.push(eq(bookingsTable.barberId, barberId));

  const bookings = await db
    .select()
    .from(bookingsTable)
    .where(conditions.length ? and(...conditions) : undefined);

  // Group by phone — find latest booking per customer
  const customerMap: Record<string, {
    customerName: string;
    customerEmail: string | null;
    customerPhone: string;
    lastBookingDate: Date;
    totalVisits: number;
  }> = {};

  for (const b of bookings) {
    if (b.status === "cancelled") continue;
    const phone = b.customerPhone;
    const existing = customerMap[phone];
    if (!existing || b.startTime > existing.lastBookingDate) {
      customerMap[phone] = {
        customerName: b.customerName,
        customerEmail: b.customerEmail,
        customerPhone: phone,
        lastBookingDate: b.startTime,
        totalVisits: (existing?.totalVisits ?? 0) + 1,
      };
    } else {
      customerMap[phone].totalVisits += 1;
    }
  }

  const thresholdMs = weeksInactive * 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();

  const inactive = Object.values(customerMap)
    .filter((c) => now - c.lastBookingDate.getTime() >= thresholdMs)
    .map((c) => ({
      customerName: c.customerName,
      customerEmail: c.customerEmail ?? null,
      customerPhone: c.customerPhone,
      lastBookingDate: c.lastBookingDate.toISOString(),
      weeksSinceLastVisit: Math.floor((now - c.lastBookingDate.getTime()) / (7 * 24 * 60 * 60 * 1000)),
      totalVisits: c.totalVisits,
    }))
    .sort((a, b) => b.weeksSinceLastVisit - a.weeksSinceLastVisit);

  res.json(inactive);
});

router.post("/send-reminder", async (req, res) => {
  const parsed = SendMarketingReminderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { customerEmails, message } = parsed.data;

  let sent = 0;
  let failed = 0;

  for (const email of customerEmails) {
    try {
      await sendMarketingReminderEmail({
        to: email,
        customerName: "Valued Customer",
        weeksSince: 6,
        message,
      });
      sent++;
    } catch (err) {
      logger.error({ err, email }, "Failed to send marketing email");
      failed++;
    }
  }

  res.json({ sent, failed, message: `Sent ${sent} email(s), ${failed} failed` });
});

export default router;
