import express from "express";
import reviewRouter from "./reviewRoutes";

const productRouter = express.Router({ mergeParams: true });

productRouter.use("/:id/reviews", reviewRouter);

export default productRouter;
