import { Router } from "express";
import {
  createPipelineHandler,
  deletePipelineHandler,
  getAllPipelinesHandler,
  getPipelineByIdHandler,
  updatePipelineHandler,
} from "../controllers/pipelineController";

const router = Router();

router.post("/", createPipelineHandler);
router.get("/", getAllPipelinesHandler);
router.get("/:id", getPipelineByIdHandler);
router.delete("/:id", deletePipelineHandler);
router.put("/:id", updatePipelineHandler);

export default router;
