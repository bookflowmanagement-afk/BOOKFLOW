import { Router } from "express";
import { db, servicesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateServiceBody,
  UpdateServiceBody,
  UpdateServiceParams,
  DeleteServiceParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const services = await db.select().from(servicesTable).orderBy(servicesTable.id);
  res.json(
    services.map((s) => ({
      ...s,
      price: Number(s.price),
    }))
  );
});

router.post("/", async (req, res) => {
  const parsed = CreateServiceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [created] = await db
    .insert(servicesTable)
    .values(parsed.data)
    .returning();
  res.status(201).json({ ...created, price: Number(created.price) });
});

router.patch("/:id", async (req, res) => {
  const params = UpdateServiceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const body = UpdateServiceBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [updated] = await db
    .update(servicesTable)
    .set(body.data)
    .where(eq(servicesTable.id, params.data.id))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Service not found" });
    return;
  }
  res.json({ ...updated, price: Number(updated.price) });
});

router.delete("/:id", async (req, res) => {
  const params = DeleteServiceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(servicesTable).where(eq(servicesTable.id, params.data.id));
  res.status(204).end();
});

export default router;
