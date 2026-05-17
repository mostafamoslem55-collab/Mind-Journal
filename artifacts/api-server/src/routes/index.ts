import { Router, type IRouter } from "express";
import healthRouter from "./health";
import doctorsRouter from "./doctors";
import patientsRouter from "./patients";
import bookingsRouter from "./bookings";
import consultationsRouter from "./consultations";
import reviewsRouter from "./reviews";
import statsRouter from "./stats";
import availabilityRouter from "./availability";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(doctorsRouter);
router.use(patientsRouter);
router.use(bookingsRouter);
router.use(consultationsRouter);
router.use(reviewsRouter);
router.use(statsRouter);
router.use(availabilityRouter);
router.use(aiRouter);

export default router;
