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
import medicalHistoryRouter from "./medicalHistory";
import adminRouter from "./admin";
import feedbackRouter from "./feedback";
import authRouter from "./auth";
import icalRouter from "./ical";
import credentialsRouter from "./credentials";
import referralsRouter from "./referrals";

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
router.use(medicalHistoryRouter);
router.use(adminRouter);
router.use(feedbackRouter);
router.use(authRouter);
router.use(icalRouter);
router.use(credentialsRouter);
router.use(referralsRouter);

export default router;
