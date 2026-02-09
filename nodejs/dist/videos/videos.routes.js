"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const videos_controller_1 = __importDefault(require("./videos.controller"));
const router = (0, express_1.Router)();
router.get("/:video_id", videos_controller_1.default.getVideo);
router.post("/", videos_controller_1.default.createVideo);
router.delete("/:video_id", videos_controller_1.default.deleteVideo);
router.put("/:video_id", videos_controller_1.default.updateVideo);
exports.default = router;
