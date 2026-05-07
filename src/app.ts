import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import {router} from "./routes";
import { errorMiddleware } from "./shared/middleware/error.middleware";
import openapiDocument from "./docs/openapi.json";

export  const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));
app.use("/api", router);

app.use(errorMiddleware);
