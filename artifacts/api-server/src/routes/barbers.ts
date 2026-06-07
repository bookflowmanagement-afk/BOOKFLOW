import { Router } from "express";
import { db, barbersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateBarberBody,
  GetBarberParams,
  UpdateBarberParams,
  UpdateBarberBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const barbers = await db.select().from(barbersTable).orderBy(barbersTable.id);
  res.json(barbers);
});

router.post("/", async (req, res) => {
  const parsed = CreateBarberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [created] = await db
    .insert(barbersTable)
    .values(parsed.data)
    .returning();
  res.status(201).json(created);
});

router.get("/:id", async (req, res) => {
  const params = GetBarberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [barber] = await db
    .select()
    .from(barbersTable)
    .where(eq(barbersTable.id, params.data.id));
  if (!barber) {
    res.status(404).json({ error: "Barber not found" });
    return;
  }
  res.json(barber);
});

router.patch("/:id", async (req, res) => {
  const params = UpdateBarberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const body = UpdateBarberBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [updated] = await db
    .update(barbersTable)
    .set(body.data)
    .where(eq(barbersTable.id, params.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Barber not found" });
    return;
  }
  res.json(updated);
});

export default router;
