import { Router } from "express";
import { db, bookingsTable, scheduleEntriesTable, scheduleExceptionsTable } from "@workspace/db";
import { eq, and, gte, lte } from "drizzle-orm";
import { GetAvailabilityQueryParams } from "@workspace/api-zod";
import { db as dbClient } from "@workspace/db";
import { servicesTable } from "@workspace/db";
import { inArray } from "drizzle-orm";

const router = Router();
const BUFFER_MINUTES = 10; // gap between appointments

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

router.get("/", async (req, res) => {
  const parsed = GetAvailabilityQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { barberId, date, serviceIds: serviceIdsStr } = parsed.data;
  const serviceIdList = serviceIdsStr
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !isNaN(n));

  // Get total duration from services
  const services = await dbClient
    .select()
    .from(servicesTable)
    .where(inArray(servicesTable.id, serviceIdList));

  const totalDuration = services.reduce((acc, s) => acc + s.duration, 0);

  // Get day of week for the date
  const dateObj = new Date(date + "T00:00:00Z");
  const dayOfWeek = dateObj.getUTCDay(); // 0=Sun

  // Check for schedule exception on this date
  const [exception] = await db
    .select()
    .from(scheduleExceptionsTable)
    .where(
      and(
        eq(scheduleExceptionsTable.barberId, barberId),
        eq(scheduleExceptionsTable.date, date)
      )
    );

  if (exception?.isBlocked) {
    res.json({ date, barberId, totalDuration, slots: [] });
    return;
  }

  // Get schedule for this day
  let workStart: number;
  let workEnd: number;

  if (exception && !exception.isBlocked && exception.customStartTime && exception.customEndTime) {
    workStart = timeToMinutes(exception.customStartTime);
    workEnd = timeToMinutes(exception.customEndTime);
  } else {
    const [schedule] = await db
      .select()
      .from(scheduleEntriesTable)
      .where(
        and(
          eq(scheduleEntriesTable.barberId, barberId),
          eq(scheduleEntriesTable.dayOfWeek, dayOfWeek),
          eq(scheduleEntriesTable.isActive, true)
        )
      );

    if (!schedule) {
      res.json({ date, barberId, totalDuration, slots: [] });
      return;
    }

    workStart = timeToMinutes(schedule.startTime);
    workEnd = timeToMinutes(schedule.endTime);
  }

  // Get existing bookings for the day
  const dayStart = new Date(date + "T00:00:00Z");
  const dayEnd = new Date(date + "T23:59:59Z");

  const existingBookings = await db
    .select()
    .from(bookingsTable)
    .where(
      and(
        eq(bookingsTable.barberId, barberId),
        gte(bookingsTable.startTime, dayStart),
        lte(bookingsTable.startTime, dayEnd)
      )
    );

  // Build blocked intervals from existing bookings
  const blockedIntervals = existingBookings
    .filter((b) => b.status !== "cancelled")
    .map((b) => {
      const start = new Date(b.startTime);
      const end = new Date(b.endTime);
      const dayStartMs = new Date(date + "T00:00:00Z").getTime();
      const startMins = Math.floor((start.getTime() - dayStartMs) / 60000);
      const endMins = Math.floor((end.getTime() - dayStartMs) / 60000);
      return { start: startMins - BUFFER_MINUTES, end: endMins + BUFFER_MINUTES };
    });

  // Generate 30-min slots
  const SLOT_STEP = 30;
  const slots: { startTime: string; endTime: string; available: boolean }[] = [];

  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  const isToday = date === todayStr;
  const currentMinutes = isToday ? now.getUTCHours() * 60 + now.getUTCMinutes() + 30 : 0;

  for (let slotStart = workStart; slotStart + totalDuration <= workEnd; slotStart += SLOT_STEP) {
    const slotEnd = slotStart + totalDuration;

    const isPast = isToday && slotStart < currentMinutes;
    const isOverlapping = blockedIntervals.some(
      (b) => slotStart < b.end && slotEnd > b.start
    );

    slots.push({
      startTime: minutesToTime(slotStart),
      endTime: minutesToTime(slotEnd),
      available: !isPast && !isOverlapping,
    });
  }

  res.json({ date, barberId, totalDuration, slots });
});

export default router;
