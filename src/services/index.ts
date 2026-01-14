import fs from "fs";
import path from "path";
import dayjs from "dayjs";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient();

export const storeReviewSummary = (productId: number, summary: string) => {
  const now = new Date();
  const expiresAt = dayjs().add(7, "days").toDate();
  const data = {
    content: summary,
    expiresAt,
    generatedAt: now,
    productId,
  };

  return prisma.summary.upsert({
    where: { productId },
    create: data,
    update: data,
  });
};

export const summarizeInstructions = () => {
  const summarizeTxt = fs.readFileSync(
    path.join(__dirname, "../prompts/summarizeReviews.txt"),
    "utf-8"
  );
  if (!summarizeTxt) {
    console.error("Missing summarize text");
  }
  return summarizeTxt;
};

export const summarizeInference = () => {
  const summarizePrompt = fs.readFileSync(
    path.join(__dirname, "../prompts/summarizePrompt.txt"),
    "utf-8"
  );
  if (!summarizePrompt) {
    console.error("Missing summarize text");
  }
  return summarizePrompt;
};
