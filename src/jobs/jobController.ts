import { Request, Response } from "express";
import { getAllJobs, getJobById, getJobDeliveries } from "./jobService";

export const getAllJobsHandler = async (_req: Request, res: Response) => {
  try {
    const jobs = await getAllJobs();

    return res.json({
      jobs,
    });
  } catch (error) {
    console.error("Get all jobs error:", error);
    return res.status(500).json({
      message: "Failed to fetch jobs",
    });
  }
};

export const getJobByIdHandler = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    const job = await getJobById(id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    return res.json({
      job,
    });
  } catch (error) {
    console.error("Get job by id error:", error);
    return res.status(500).json({
      message: "Failed to fetch job",
    });
  }
};

export const getJobDeliveriesHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const id = String(req.params.id);

    const job = await getJobById(id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    const deliveries = await getJobDeliveries(id);

    return res.json({
      deliveries,
    });
  } catch (error) {
    console.error("Get job deliveries error:", error);
    return res.status(500).json({
      message: "Failed to fetch delivery attempts",
    });
  }
};
