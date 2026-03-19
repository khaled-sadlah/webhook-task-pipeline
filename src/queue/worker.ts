import { Worker } from "bullmq";
import IORedis from "ioredis";
import prisma from "../db/prisma";
import { processPayload } from "../services/processingService";
import { deliverToSubscribers } from "../services/deliveryService";

const connection = new IORedis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT || 6379),
  maxRetriesPerRequest: null,
});

const worker = new Worker(
  "jobs",
  async (job) => {
    const { jobId } = job.data;

    console.log("Processing job:", jobId);

    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "processing",
        startedAt: new Date(),
      },
    });

    const jobData = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        event: true,
        pipeline: true,
      },
    });

    if (!jobData) {
      throw new Error("Job not found");
    }

    const result = processPayload(
      jobData.pipeline.actionType as any,
      jobData.pipeline.actionConfig,
      jobData.event.payload
    );

    await deliverToSubscribers(jobId, result);

    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "completed",
        result,
        finishedAt: new Date(),
      },
    });

    console.log("Job completed:", jobId);
  },
  { connection }
);

console.log("Worker started...");

export default worker;
