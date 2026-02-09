"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class VideosService {
    videos = [];
    base_url = "http://localhost:8000";
    async createVideo(video) {
        const newVideo = {
            ...video,
            timestamp: new Date(),
            video_id: crypto.randomUUID(),
        };
        this.videos.push(newVideo);
        const response = await fetch(`${this.base_url}/comments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                ...newVideo,
                action: "init"
            })
        });
        if (!response.ok)
            throw new Object({ code: response.status, message: "Failed to initialize comments for video" });
        return newVideo;
    }
    async getVideo(video_id, includeStats) {
        const video = this.videos.find(v => v.video_id === video_id);
        if (!video)
            throw new Object({ code: 404, message: "Video not found" });
        if (includeStats) {
            const response = await fetch(`${this.base_url}/stats/${video_id}`);
            if (!response.ok)
                throw new Object({ code: response.status, message: "Failed to fetch comments for video" });
            const stats = (await response.json());
            return Object.assign({}, video, stats);
        }
        return video;
    }
    async deleteVideo(video_id) {
        const index = this.videos.findIndex(v => v.video_id === video_id);
        if (index === -1)
            throw new Object({ code: 404, message: "Video not found" });
        this.videos.splice(index, 1);
        const response = await fetch(`${this.base_url}/comments/${video_id}`, {
            method: "DELETE",
        });
        if (!response.ok)
            throw new Object({ code: response.status, message: "Failed to delete comments for video" });
    }
    async updateVideo(video_id, updateInSaS, updates) {
        const video = this.videos.find(v => v.video_id === video_id);
        if (!video)
            throw new Object({ code: 404, message: "Video not found" });
        Object.assign(video, updates);
        const response = await fetch(`${this.base_url}/comments/${video_id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                ...video,
                action: "update"
            })
        });
        if (!response.ok)
            throw new Object({ code: response.status, message: "Failed to update comments for video" });
        return video;
    }
}
exports.default = VideosService;
