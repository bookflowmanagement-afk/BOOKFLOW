import { Router, type IRouter } from "express";
import healthRouter from "./health";
import servicesRouter from "./services";
import barbersRouter from "./barbers";
import scheduleRouter from "./schedule";
import availabilityRouter from "./availability";
import bookingsRouter from "./bookings";
import paymentsRouter from "./payments";
import analyticsRouter from "./analytics";
import marketingRouter from "./marketing";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/services", servicesRouter);
router.use("/barbers", barbersRouter);
router.use("/barbers/:barberId/schedule", scheduleRouter);
router.use("/availability", availabilityRouter);
router.use("/bookings", bookingsRouter);
router.use("/payments", paymentsRouter);
router.use("/analytics", analyticsRouter);
router.use("/marketing", marketingRouter);

export default router;
