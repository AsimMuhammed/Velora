import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import companiesRouter from "./companies";
import categoriesRouter from "./categories";
import productsRouter from "./products";
import rfqsRouter from "./rfqs";
import quotationsRouter from "./quotations";
import ordersRouter from "./orders";
import messagesRouter from "./messages";
import notificationsRouter from "./notifications";
import reviewsRouter from "./reviews";
import subscriptionsRouter from "./subscriptions";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(companiesRouter);
router.use(categoriesRouter);
router.use(productsRouter);
router.use(rfqsRouter);
router.use(quotationsRouter);
router.use(ordersRouter);
router.use(messagesRouter);
router.use(notificationsRouter);
router.use(reviewsRouter);
router.use(subscriptionsRouter);
router.use(analyticsRouter);

export default router;
