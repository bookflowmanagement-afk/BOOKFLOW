import { Router } from "express";
import { db, bookingsTable, bookingServicesTable, barbersTable, servicesTable } from "@workspace/db";
import { eq, and, gte, lte, inArray, sql } from "drizzle-orm";
import {
  CreateBookingBody,
  GetBookingParams,
  UpdateBookingParams,
  UpdateBookingBody,
  CancelBookingParams,
  ListBookingsQueryParams,
} from "@workspace/api-zod";
import { sendBookingConfirmationEmail } from "../lib/email.js";
import { logger } from "../lib/logger.js";

const router = Router();

async function buildBookingDetail(booking: typeof bookingsTable.$inferSelect) {
  const [barber] = await db.select().from(barbersTable).where(eq(barbersTable.id, booking.barberId));
  const bsRows = await db.select().from(bookingServicesTable).where(eq(bookingServicesTable.bookingId, booking.id));
  const serviceIds = bsRows.map((r) => r.serviceId);
  const services = serviceIds.length
    ? await db.select().from(servicesTable).where(inArray(servicesTable.id, serviceIds))
    : [];

  return {
    ...booking,
    totalPrice: Number(booking.totalPrice),
    startTime: booking.startTime.toISOString(),
    endTime: booking.endTime.toISOString(),
    createdAt: booking.createdAt.toISOString(),
    barberName: barber?.name ?? "",
    services: services.map((s) => ({ ...s, price: Number(s.price) })),
  };
}

router.get("/", async (req, res) => {
  const parsed = ListBookingsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { barberId, date, status, month } = parsed.data;

  let query = db.select().from(bookingsTable).$dynamic();

  const conditions = [];
  if (barberId) conditions.push(eq(bookingsTable.barberId, barberId));
  if (status) conditions.push(eq(bookingsTable.status, status));
  if (date) {
    const dayStart = new Date(date + "T00:00:00Z");
    const dayEnd = new Date(date + "T23:59:59Z");
    conditions.push(gte(bookingsTable.startTime, dayStart));
    conditions.push(lte(bookingsTable.startTime, dayEnd));
  } else if (month) {
    // month = "YYYY-MM"
    const [year, mon] = month.split("-").map(Number);
    const monthStart = new Date(Date.UTC(year, mon - 1, 1));
    const monthEnd = new Date(Date.UTC(year, mon, 1));
    conditions.push(gte(bookingsTable.startTime, monthStart));
    conditions.push(lte(bookingsTable.startTime, monthEnd));
  }

  if (conditions.length) query = query.where(and(...conditions));

  const bookings = await query.orderBy(bookingsTable.startTime);
  const detailed = await Promise.all(bookings.map(buildBookingDetail));
  res.json(detailed);
});

router.post("/", async (req, res) => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { barberId, serviceIds, startTime, customerName, customerEmail, customerPhone, paymentMethod, notes, stripePaymentIntentId } = parsed.data;

  // Get services to compute totals
  const services = await db.select().from(servicesTable).where(inArray(servicesTable.id, serviceIds));
  const totalDuration = services.reduce((acc, s) => acc + s.duration, 0);
  const totalPrice = services.reduce((acc, s) => acc + Number(s.price), 0);

  const startDate = new Date(startTime);
  const endDate = new Date(startDate.getTime() + totalDuration * 60000);

  // Double-booking check: find any non-cancelled booking for same barber that overlaps
  const existing = await db
    .select()
    .from(bookingsTable)
    .where(
      and(
        eq(bookingsTable.barberId, barberId),
        sql`${bookingsTable.status} != 'cancelled'`,
        lte(bookingsTable.startTime, endDate),
        gte(bookingsTable.endTime, startDate)
      )
    );

  if (existing.length > 0) {
    res.status(409).json({ error: "Time slot is no longer available" });
    return;
  }

  const [booking] = await db
    .insert(bookingsTable)
    .values({
      barberId,
      startTime: startDate,
      endTime: endDate,
      totalPrice: totalPrice.toString(),
      totalDuration,
      status: "confirmed",
      paymentMethod: paymentMethod ?? "in_shop",
      stripePaymentIntentId: stripePaymentIntentId ?? null,
      customerName,
      customerEmail: customerEmail ?? null,
      customerPhone,
      notes: notes ?? null,
    })
    .returning();

  // Insert booking services
  if (serviceIds.length) {
    await db.insert(bookingServicesTable).values(
      serviceIds.map((sid) => ({ bookingId: booking.id, serviceId: sid }))
    );
  }

  const detail = await buildBookingDetail(booking);

  // Send confirmation email if email provided
  if (customerEmail) {
    sendBookingConfirmationEmail(detail).catch((err) => {
      logger.error({ err }, "Failed to send booking confirmation email");
    });
  }

  res.status(201).json(detail);
});

router.get("/:id", async (req, res) => {
  const params = GetBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.id));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  res.json(await buildBookingDetail(booking));
});

router.patch("/:id", async (req, res) => {
  const params = UpdateBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const body = UpdateBookingBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [updated] = await db
    .update(bookingsTable)
    .set(body.data)
    .where(eq(bookingsTable.id, params.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  res.json(await buildBookingDetail(updated));
});

router.delete("/:id", async (req, res) => {
  const params = CancelBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [updated] = await db
    .update(bookingsTable)
    .set({ status: "cancelled" })
    .where(eq(bookingsTable.id, params.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  res.json(await buildBookingDetail(updated));
});

export default router;
