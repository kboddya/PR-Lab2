interface VideoMinimal {
    owner_id: string;
    allow_comments: boolean;
}

interface Video extends VideoMinimal {
    video_id: string;
    top_comment?: string;
    timestamp: Date;
}

interface Stats {
    comments: string[];
    likes: number;
    views: number;
}

interface VideoWithStats extends Video, Stats { }

class VideosService {
    private videos: Video[] = [];
    private readonly base_url: string = "http://python-sas-api";

    async createVideo(video: VideoMinimal): Promise<Video> {
        const newVideo: Video = {
            ...video,
            timestamp: new Date(),
            video_id: crypto.randomUUID(),
        }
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
        })
        if (!response.ok) throw new Object({ code: response.status, message: "Failed to initialize comments for video" });
        return newVideo;
    }

    async getVideo(video_id: string, includeStats: boolean): Promise<VideoWithStats | Video> {
        const video = this.videos.find(v => v.video_id === video_id);
        if (!video) throw new Object({ code: 404, message: "Video not found" });
        if (includeStats) {
            const response = await fetch(`${this.base_url}/stats/${video_id}`);
            if (!response.ok) throw new Object({ code: response.status, message: "Failed to fetch comments for video" });
            const stats: Stats = (await response.json()) as Stats;
            return Object.assign({}, video, stats) as VideoWithStats;
        }
        return video;
    }

    async deleteVideo(video_id: string): Promise<void> {
        const index = this.videos.findIndex(v => v.video_id === video_id);
        if (index === -1) throw new Object({ code: 404, message: "Video not found" });
        this.videos.splice(index, 1);
        const response = await fetch(`${this.base_url}/stats/${video_id}`, {
            method: "DELETE",
        });
        if (!response.ok) throw new Object({ code: response.status, message: "Failed to delete comments for video" });
    }

    async updateVideo(video_id: string, updateInSaS: boolean, updates: Partial<Video>): Promise<Video> {
        if (updates === undefined || updates === null) throw new Object({ code: 400, message: updates });
        if (Object.keys(updates).length === 0) throw new Object({ code: 400, message: "No updates provided" });
        const video = this.videos.find(v => v.video_id === video_id);
        if (!video) throw new Object({ code: 404, message: "Video not found" });
        Object.assign(video, updates);
        if (!updateInSaS) return video;
        const response = await fetch(`${this.base_url}/comments/${video_id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                action: video.allow_comments ? "open_comments" : "hide_comments"
            })
        });
        if (!response.ok) throw new Object({ code: response.status, message: "Failed to update comments for video" });
        return video;
    }
}

export default VideosService;
export { Video, VideoMinimal, VideoWithStats }