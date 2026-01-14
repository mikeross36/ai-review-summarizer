import express from "express";
import { getReviews, summarizeReviews } from "../controllers/reviewController";

const reviewRouter = express.Router({ mergeParams: true });

reviewRouter.get("/", getReviews);
reviewRouter.post("/summarize", summarizeReviews);

export default reviewRouter;
