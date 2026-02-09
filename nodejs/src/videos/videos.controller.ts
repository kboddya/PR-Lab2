import VideosService, { VideoMinimal } from "./videos.service"

const videosService = new VideosService();

const VideosController = {
    async createVideo(req, res) {
        const video = await videosService.createVideo(req.body);
        if (!video) return res.status(400).json({ message: "Failed to create video" });
        try {
            res.status(201).json(video);
        } catch (error) {
            res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
        }
    },

    async getVideo(req, res) {
        const { video_id } = req.params;
        const includeStats = !(req.query.includeStats === "false");
        try {
            const video = await videosService.getVideo(video_id, includeStats);
            res.status(200).json(video);
        } catch (error) {
            res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
        }
    },

    async deleteVideo(req, res) {
        const { video_id } = req.params;
        try {
            await videosService.deleteVideo(video_id);
            res.status(204).send();
        } catch (error) {
            res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
        }
    },

    async updateVideo(req, res) {
        const { video_id } = req.params;
        const updates = req.body as Partial<VideoMinimal>;
        try {
            const updatedVideo = await videosService.updateVideo(video_id, !Object.keys(updates).includes("top_comment"), updates);
            res.status(200).json(updatedVideo);
        } catch (error) {
            res.status(error.code || 500).json({ message: error.message || "Internal Server Error" });
        }
    }
}

export default VideosController;