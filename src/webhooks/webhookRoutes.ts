import { Router } from "express";
import { handleWebhook } from "./webhookController";

const router = Router();

router.post("/:token", handleWebhook);

export default router;
