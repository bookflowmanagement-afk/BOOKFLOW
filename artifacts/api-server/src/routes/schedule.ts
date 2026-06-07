import { Router } from "express";
import { db, scheduleEntriesTable, scheduleExceptionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GetBarberScheduleParams,
  UpdateBarberScheduleParams,
  UpdateBarberScheduleBody,
  ListScheduleExceptionsParams,
  CreateScheduleExceptionParams,
  CreateScheduleExceptionBody,
} from "@workspace/api-zod";

const router = Router({ mergeParams: true });

// GET /barbers/:barberId/schedule
router.get("/", async (req, res) => {
  const params = GetBarberScheduleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid barberId" });
    return;
  }
  const entries = await db
    .select()
    .from(scheduleEntriesTable)
    .where(eq(scheduleEntriesTable.barberId, params.data.barberId))
    .orderBy(scheduleEntriesTable.dayOfWeek);
  res.json(entries);
});

// PUT /barbers/:barberId/schedule
router.put("/", async (req, res) => {
  const params = UpdateBarberScheduleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid barberId" });
    return;
  }
  const body = UpdateBarberScheduleBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  // Delete existing and replace
  await db
    .delete(scheduleEntriesTable)
    .where(eq(scheduleEntriesTable.barberId, params.data.barberId));

  const inserted = await db
    .insert(scheduleEntriesTable)
    .values(
      body.data.entries.map((e) => ({
        ...e,
        barberId: params.data.barberId,
      }))
    )
    .returning();

  res.json(inserted);
});

// GET /barbers/:barberId/schedule/exceptions
router.get("/exceptions", async (req, res) => {
  const params = ListScheduleExceptionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid barberId" });
    return;
  }
  const exceptions = await db
    .select()
    .from(scheduleExceptionsTable)
    .where(eq(scheduleExceptionsTable.barberId, params.data.barberId))
    .orderBy(scheduleExceptionsTable.date);
  res.json(exceptions);
});

// POST /barbers/:barberId/schedule/exceptions
router.post("/exceptions", async (req, res) => {
  const params = CreateScheduleExceptionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid barberId" });
    return;
  }
  const body = CreateScheduleExceptionBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [created] = await db
    .insert(scheduleExceptionsTable)
    .values({ ...body.data, barberId: params.data.barberId })
    .returning();
  res.status(201).json(created);
});

export default router;
