import dotenv from "dotenv";
dotenv.config();
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import logger from "./utils/logger";

import reviewRouter from "./routes/reviewRoutes";
import productRouter from "./routes/productRoutes";

const clientOrigin = process.env.CLIENT_ORIGIN as string;

const app = express();

app.use(
  cors({
    credentials: true,
    origin: clientOrigin,
    methods: ["POST", "GET"],
  })
);
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(err.stack);
  return res
    .status(500)
    .json({ success: false, message: err.message || "Internal Server Error" });
});

app.use("/api/reviews", reviewRouter);
app.use("/api/products", productRouter);

const port = process.env.PORT || 5000;

app.listen(port, () => logger.info(`Server is runnin on port ${port}`));
