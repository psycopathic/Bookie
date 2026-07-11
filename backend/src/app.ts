import express from "express";
import cors from "cors";
import { prisma } from "./lib/prisma.js";

const app = express();

app.locals.prisma = prisma;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Hello World!");
});

export default app;
