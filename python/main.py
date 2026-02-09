from fastapi import FastAPI, status
from fastapi.responses import JSONResponse
from fastapi.requests import Request
import requests
import logging
import uuid
from typing import Final, Optional

app = FastAPI()

class Comment:

    def __init__(self, video_id: str, comment_id: str, comment: str):
        self.video_id = video_id
        self.comment_id = comment_id
        self.comment = comment

class VideoStat:
    def __init__(self, video_id: str, views: int, allow_comments: bool = True, top_comment: Optional[Comment] = None):
        self.video_id = video_id
        self.views = views
        self.allow_comments = allow_comments
        self.top_comment = top_comment

    def __dict__(self):
        return {
            "video_id": self.video_id,
            "views": self.views,
            "allow_comments": self.allow_comments,
        }
        


video_stats: list[VideoStat] = []

comments: list[Comment] = []

base_url: Final[str] = "http://node-vcs-api"

@app.get("/stats/{video_id}")
async def get_video_stats(video_id: str):
    logging.info(f"Received request for video_id: {video_id}")
    for stat in video_stats:
        if stat.video_id == video_id:
            response = stat.__dict__()
            stat.views += 1
            return JSONResponse(content=response, status_code=status.HTTP_200_OK)
    return JSONResponse(content={"message": "Video not found"}, status_code=404)

@app.post("/comments")
async def add_comment(self: Request):
    body = await self.json()
    action = body.get("action")
    video_id=body["video_id"]
    if action == "init":
        video_stats.append(VideoStat(video_id, views=0))
        return JSONResponse(content={"message": "Video initialized"}, status_code=status.HTTP_201_CREATED)
    elif action == "append_comment":
        response = requests.get(f"{base_url}/videos/{video_id}?includeStats=false")
        if response.status_code == 200:
            comment_data = Comment(
                video_id=video_id,
                comment_id=str(uuid.uuid4()),
                comment=body["comment"]
            )
            comments.append(comment_data)
            return JSONResponse(content=comment_data.__dict__, status_code=status.HTTP_201_CREATED)
        else: 
            return JSONResponse(content={"message": "Video not found in video service"}, status_code=404)
    else:
        return JSONResponse(content={"message": "Invalid action"}, status_code=400)
    

# @app.put("/comments/{comment_id}")
# async def update_comment(comment_id: str, self: Request):
#     body = await self.json()
#     for comment in comments:
#         if comment.comment_id == comment_id:
#             if body.get("action") == "set_top_comment":
#                 for stat in video_stats:
#                     if stat.video_id == comment.video_id:
#                         stat.top_comment = comment
#                         response = requests.put(f"{base_url}/videos/{comment.video_id}", json={"top_comment": comment.comment})
#                         if response.status_code != 200:
#                             return JSONResponse(content={"message": "Failed to update top comment in video service"}, status_code=500)
#                         return JSONResponse(content={"message": "Top comment set"}, status_code=status.HTTP_200_OK)
#                     return JSONResponse(content={"message": "Video stats not found"}, status_code=404)
#             elif body.get("action") == "hide_comments":
#                 for i in range(len(comments)-1, -1, -1):
#                     if comments[i].video_id == comment.video_id:
#                         del comments[i]
#                 return JSONResponse(content={"message": "Comments hidden"}, status_code=status.HTTP_200_OK)
#             elif body.get("action") == "open_comments":
#                 return JSONResponse(content={"message": "Comments opened"}, status_code=status.HTTP_200_OK)
#             comment.comment = body["comment"]
#             return JSONResponse(content=comment.__dict__, status_code=status.HTTP_200_OK)
        
#     return JSONResponse(content={"message": "Comment not found"}, status_code=404)


@app.put("/comments/{video_id}")
async def update_comment(video_id: str, self: Request):
    body = await self.json()
    if body.get("action") == "hide_comments":
        for stat in video_stats:
            if stat.video_id == video_id:
                stat.allow_comments = False
                stat.top_comment = None
                break
        for i in range(len(comments)-1, -1, -1):
            if comments[i].video_id == video_id:
                del comments[i]
        return JSONResponse(content={"message": "Comments hidden"}, status_code=status.HTTP_200_OK)
    elif body.get("action") == "open_comments":
        for stat in video_stats:
            if stat.video_id == video_id:
                stat.allow_comments = True
                return JSONResponse(content={"message": "Comments opened"}, status_code=status.HTTP_200_OK)
    elif body.get("action") == "set_top_comment":
        comment_id = body.get("comment_id")
        for comment in comments:
            if comment.comment_id == comment_id and comment.video_id == video_id:
                for stat in video_stats:
                    if stat.video_id == video_id:
                        stat.top_comment = comment
                        return JSONResponse(content={"message": "Top comment set"}, status_code=status.HTTP_200_OK)
                return JSONResponse(content={"message": "Video stats not found"}, status_code=404)
        return JSONResponse(content={"message": "Comment not found"}, status_code=404)
    return JSONResponse(content={"message": "Invalid action"}, status_code=400)

@app.delete("/stats/{video_id}")
async def delete_video_stats(video_id: str):
    for i, stat in enumerate(video_stats):
        if stat.video_id == video_id:
            del video_stats[i]
            for j in range(len(comments)-1, -1, -1):
                if comments[j].video_id == video_id:
                    del comments[j]
            return JSONResponse(content={"message": "Video stats deleted"}, status_code=status.HTTP_200_OK)
    return JSONResponse(content={"message": "Video stats not found"}, status_code=404)

