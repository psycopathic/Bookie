import express from "express";
import cors from "cors";
import { prisma } from "./lib/prisma.js";
import { ApiError } from "./utils/ApiError.js";
import requestLogger from "./middleware/requestLogger.js";
import errorLogger from "./middleware/errorLogger.js";
import appRoutes from "./routes/app.routes.js";
import bookRoutes from "./modules/books/book.routes.js";
import userRoutes from "./modules/users/user.routes.js";

const app = express();

app.locals.prisma = prisma;

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use(appRoutes);
app.use("/api/users", userRoutes);
app.use("/api/books", bookRoutes);

app.use((req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
});

app.use(errorLogger);

export default app;
