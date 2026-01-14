// Review entity from Prisma
import { Review, Summary } from "../generated/prisma/client";

/**
 * Response type for GET /reviews/:id
 */
export type GetReviewsResponseType = {
  summary: string | null;
  reviews: Review[];
};

/**
 * Response type for POST /reviews/:id/summarize
 */
export type SummarizeReviewsResponseType = {
  summary: string;
};
