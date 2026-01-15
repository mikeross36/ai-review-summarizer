import { Request, Response } from "express";
import { PrismaClient } from "../generated/prisma/client";
import logger from "../utils/logger";
import OpenAI from "openai";
import { summarizeInstructions, storeReviewSummary } from "../services";
import {
  GetReviewsResponseType,
  SummarizeReviewsResponseType,
} from "../@types";
import { summarize } from "../llm";

const prisma = new PrismaClient();
// +++ USING GPT-4.1 OpenAI MODEL ***
// const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
// const llm = process.env.LLM as string;
const summarizeText = summarizeInstructions();

const getProductId = (req: Request, res: Response): number | null => {
  const productId = Number(req.params.id);
  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product ID" });
    return null;
  }
  return productId;
};

export const getReviews = async (
  req: Request,
  res: Response<GetReviewsResponseType | { error: string }>
) => {
  if (!prisma) {
    logger.error("Prisma client not provided");
    return;
  }
  try {
    const productId = getProductId(req, res);
    if (productId === null) return;

    const productWithReviews = await prisma.product.findUnique({
      where: { id: productId },
      include: { reviews: { orderBy: { createdAt: "desc" } } },
    });
    if (!productWithReviews) {
      return res.status(404).json({ error: "Product not found" });
    }
    const { reviews } = productWithReviews;
    const summaryContent = await prisma.summary.findFirst({
      where: { productId, expiresAt: { gt: new Date() } },
    });
    if (!summaryContent) {
      logger.warn("Summary for review not generated or expired");
    }
    return res.status(200).json({
      summary: summaryContent?.content ?? null,
      reviews,
    });
  } catch (err) {
    logger.error(`Error getting product reviews: ${(err as Error).message}`);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

export const summarizeReviews = async (
  req: Request,
  res: Response<SummarizeReviewsResponseType | { error: string }>
) => {
  if (!prisma) {
    logger.error("Prisma client not provided");
    throw new Error("Prisma client not provided");
  }
  if (!summarizeText) {
    logger.error("Summarize instructions not provided");
    throw new Error("Summarize instructions not provided");
  }
  // +++ USING GPT-4.1 OpenAI MODEL ***
  // if (!client || !llm) {
  //   logger.error("OpenAI client or LLM not provided");
  //   throw new Error("OpenAI client or LLM not provided");
  // }
  try {
    const productId = getProductId(req, res);
    if (productId === null) return;

    const productExists = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!productExists) {
      return res.status(404).json({ error: "Product not found" });
    }
    const reviews = await prisma.review.findMany({
      where: { productId },
      orderBy: { createdAt: "desc" },
    });
    if (!reviews.length) {
      return res
        .status(400)
        .json({ error: "There are no reviews to summarize" });
    }
    const joinedReviews = reviews
      .map((review) => review.content)
      .slice(0, 10)
      .join("\n\n");

    const existingSummary = await prisma.summary.findFirst({
      where: { productId, expiresAt: { gt: new Date() } },
    });
    if (existingSummary) {
      return res.status(200).json({ summary: existingSummary.content });
    }
    // +++ USING GPT-4.1 OpenAI MODEL ***
    // const instructions = summarizeText.replace(
    //   "{{joinedReviews}}",
    //   joinedReviews
    // );
    // const response = await client.responses.create({
    //   model: llm,
    //   input: instructions,
    //   temperature: 0.2,
    //   max_output_tokens: 500,
    // });

    // *** USING HUGGINGFACE OPEN SOURCE MODEL ***
    const summary = await summarize(joinedReviews);
    if (!summary) {
      logger.error("Empty response from OpenAI");
      return res.status(500).json({ error: "Failed to generate summary" });
    }
    await storeReviewSummary(productId, summary);

    return res.status(200).json({ summary });
  } catch (err) {
    logger.error(
      `Failed to summarize reviews for product ${req.params.id}: ${
        (err as Error).message
      }`
    );
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
