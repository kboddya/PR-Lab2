import { Router } from "express";
import VideoController from "./videos.controller";

const router = Router();

router.get("/:video_id", VideoController.getVideo);
router.post("/", VideoController.createVideo);
router.delete("/:video_id", VideoController.deleteVideo);
router.put("/:video_id", VideoController.updateVideo);

export default router;