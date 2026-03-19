import { Request, Response } from "express";
import prisma from "../db/prisma";
import { jobQueue } from "../queue/queue";

export const handleWebhook = async (req: Request, res: Response) => {
  try {
    const token = String(req.params.token);

    const pipeline = await prisma.pipeline.findUnique({
      where: {
        webhookToken: token,
      },
    });

    if (!pipeline) {
      return res.status(404).json({
        message: "Pipeline not found",
      });
    }

    const event = await prisma.webhookEvent.create({
      data: {
        pipelineId: pipeline.id,
        payload: req.body,
      },
    });

    const job = await prisma.job.create({
      data: {
        pipelineId: pipeline.id,
        eventId: event.id,
        status: "pending",
      },
    });

    await jobQueue.add("process-job", {
      jobId: job.id,
    });

    return res.status(202).json({
      message: "Webhook received",
      jobId: job.id,
    });
  } catch (error) {
    console.error("Webhook error:", error);
    return res.status(500).json({
      message: "Failed to process webhook",
    });
  }
};
