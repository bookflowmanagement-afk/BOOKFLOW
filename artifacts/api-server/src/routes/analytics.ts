import { Router } from "express";
import { db, bookingsTable, bookingServicesTable, servicesTable } from "@workspace/db";
import { eq, and, gte, sql, count, sum } from "drizzle-orm";
import {
  GetAnalyticsSummaryQueryParams,
  GetRevenueChartQueryParams,
  GetTopServicesQueryParams,
} from "@workspace/api-zod";

const router = Router();

function getPeriodStart(period?: string): Date | null {
  const now = new Date();
  if (!period || period === "all") return null;
  const days = period === "7d" ? 7 : period === "30d" ? 30 : period === "90d" ? 90 : 30;
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  return d;
}

router.get("/summary", async (req, res) => {
  const parsed = GetAnalyticsSummaryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { barberId, period } = parsed.data;
  const periodStart = getPeriodStart(period);

  const conditions = [];
  if (barberId) conditions.push(eq(bookingsTable.barberId, barberId));
  if (periodStart) conditions.push(gte(bookingsTable.createdAt, periodStart));

  const allBookings = await db
    .select()
    .from(bookingsTable)
    .where(conditions.length ? and(...conditions) : undefined);

  const totalBookings = allBookings.length;
  const completedBookings = allBookings.filter((b) => b.status === "completed").length;
  const cancelledBookings = allBookings.filter((b) => b.status === "cancelled").length;
  const noShows = allBookings.filter((b) => b.status === "no_show").length;
  const totalRevenue = allBookings
    .filter((b) => b.status !== "cancelled")
    .reduce((acc, b) => acc + Number(b.totalPrice), 0);

  // Count unique customers (by phone)
  const phoneCounts: Record<string, number> = {};
  for (const b of allBookings) {
    phoneCounts[b.customerPhone] = (phoneCounts[b.customerPhone] ?? 0) + 1;
  }
  const newCustomers = Object.values(phoneCounts).filter((c) => c === 1).length;
  const returningCustomers = Object.values(phoneCounts).filter((c) => c > 1).length;

  res.json({
    totalBookings,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    completedBookings,
    cancelledBookings,
    averageBookingValue: totalBookings > 0 ? Math.round((totalRevenue / totalBookings) * 100) / 100 : 0,
    newCustomers,
    returningCustomers,
    noShowRate: totalBookings > 0 ? Math.round((noShows / totalBookings) * 1000) / 10 : 0,
  });
});

router.get("/revenue", async (req, res) => {
  const parsed = GetRevenueChartQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { barberId, period } = parsed.data;
  const periodStart = getPeriodStart(period ?? "30d");

  const conditions = [];
  if (barberId) conditions.push(eq(bookingsTable.barberId, barberId));
  if (periodStart) conditions.push(gte(bookingsTable.startTime, periodStart));

  const bookings = await db
    .select()
    .from(bookingsTable)
    .where(conditions.length ? and(...conditions) : undefined);

  // Group by date
  const grouped: Record<string, { revenue: number; bookings: number }> = {};
  for (const b of bookings) {
    if (b.status === "cancelled") continue;
    const day = b.startTime.toISOString().split("T")[0];
    if (!grouped[day]) grouped[day] = { revenue: 0, bookings: 0 };
    grouped[day].revenue += Number(b.totalPrice);
    grouped[day].bookings += 1;
  }

  const result = Object.entries(grouped)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => ({
      date,
      revenue: Math.round(data.revenue * 100) / 100,
      bookings: data.bookings,
    }));

  res.json(result);
});

router.get("/top-services", async (req, res) => {
  const parsed = GetTopServicesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { barberId, period } = parsed.data;
  const periodStart = getPeriodStart(period ?? "30d");

  // Get booking IDs in period
  const bookingConditions = [];
  if (barberId) bookingConditions.push(eq(bookingsTable.barberId, barberId));
  if (periodStart) bookingConditions.push(gte(bookingsTable.startTime, periodStart));

  const bookings = await db
    .select({ id: bookingsTable.id, totalPrice: bookingsTable.totalPrice })
    .from(bookingsTable)
    .where(bookingConditions.length ? and(...bookingConditions) : undefined);

  if (!bookings.length) {
    res.json([]);
    return;
  }

  const bookingIds = bookings.map((b) => b.id);

  // Count per service
  const serviceCounts: Record<number, { count: number; revenue: number }> = {};
  for (const bs of await db.select().from(bookingServicesTable)) {
    if (!bookingIds.includes(bs.bookingId)) continue;
    const booking = bookings.find((b) => b.id === bs.bookingId);
    if (!serviceCounts[bs.serviceId]) serviceCounts[bs.serviceId] = { count: 0, revenue: 0 };
    serviceCounts[bs.serviceId].count += 1;
    // Rough revenue split (divide total equally)
    const serviceCount = Object.keys(serviceCounts).length;
    serviceCounts[bs.serviceId].revenue += booking ? Number(booking.totalPrice) : 0;
  }

  const services = await db.select().from(servicesTable);
  const result = services
    .filter((s) => serviceCounts[s.id])
    .map((s) => ({
      serviceId: s.id,
      serviceName: s.name,
      bookingCount: serviceCounts[s.id]?.count ?? 0,
      revenue: Math.round((serviceCounts[s.id]?.revenue ?? 0) * 100) / 100,
    }))
    .sort((a, b) => b.bookingCount - a.bookingCount)
    .slice(0, 10);

  res.json(result);
});

export default router;
