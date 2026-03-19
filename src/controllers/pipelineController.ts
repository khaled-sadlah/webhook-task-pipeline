import { Request, Response } from "express";
import {
  createPipeline,
  deletePipelineById,
  getAllPipelines,
  getPipelineById,
  updatePipelineById,
} from "../services/pipelineService";

export const createPipelineHandler = async (req: Request, res: Response) => {
  try {
    const { name, actionType, actionConfig, subscribers } = req.body;

    if (!name || !actionType || !actionConfig || !Array.isArray(subscribers)) {
      return res.status(400).json({
        message: "name, actionType, actionConfig, and subscribers are required",
      });
    }

    const pipeline = await createPipeline({
      name,
      actionType,
      actionConfig,
      subscribers,
    });

    return res.status(201).json({
      message: "Pipeline created successfully",
      pipeline,
      webhookUrl: `/webhooks/${pipeline.webhookToken}`,
    });
  } catch (error) {
    console.error("Create pipeline error:", error);
    return res.status(500).json({
      message: "Failed to create pipeline",
    });
  }
};

export const getAllPipelinesHandler = async (_req: Request, res: Response) => {
  try {
    const pipelines = await getAllPipelines();

    return res.json({
      pipelines,
    });
  } catch (error) {
    console.error("Get all pipelines error:", error);
    return res.status(500).json({
      message: "Failed to fetch pipelines",
    });
  }
};

export const getPipelineByIdHandler = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    const pipeline = await getPipelineById(id);

    if (!pipeline) {
      return res.status(404).json({
        message: "Pipeline not found",
      });
    }

    return res.json({
      pipeline,
    });
  } catch (error) {
    console.error("Get pipeline by id error:", error);
    return res.status(500).json({
      message: "Failed to fetch pipeline",
    });
  }
};

export const deletePipelineHandler = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    const pipeline = await getPipelineById(id);

    if (!pipeline) {
      return res.status(404).json({
        message: "Pipeline not found",
      });
    }

    await deletePipelineById(id);

    return res.json({
      message: "Pipeline deleted successfully",
    });
  } catch (error) {
    console.error("Delete pipeline error:", error);
    return res.status(500).json({
      message: "Failed to delete pipeline",
    });
  }
};

export const updatePipelineHandler = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    const existing = await getPipelineById(id);

    if (!existing) {
      return res.status(404).json({
        message: "Pipeline not found",
      });
    }

    const updated = await updatePipelineById(id, req.body);

    return res.json({
      message: "Pipeline updated successfully",
      pipeline: updated,
    });
  } catch (error) {
    console.error("Update pipeline error:", error);
    return res.status(500).json({
      message: "Failed to update pipeline",
    });
  }
};
