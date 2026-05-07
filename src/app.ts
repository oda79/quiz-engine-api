import express from "express";
import cors from "cors";
import helmet from "helmet";
import {router} from "./routes";
import { errorMiddleware } from "./shared/middleware/error.middleware";

export  const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api", router);

app.use(errorMiddleware);
