import express from "express";
import prisma from "./db/prisma";
import pipelineRoutes from "./routes/pipelineRoutes";
import webhookRoutes from "./webhooks/webhookRoutes";
import jobRoutes from "./jobs/jobRoutes";

const app = express();

app.use(express.json());

app.get("/health", async (_req, res) => {
  const pipelines = await prisma.pipeline.findMany();

  res.json({
    message: "Server is running",
    pipelinesCount: pipelines.length,
  });
});

app.use("/pipelines", pipelineRoutes);
app.use("/webhooks", webhookRoutes);
app.use("/jobs", jobRoutes);

export default app;
