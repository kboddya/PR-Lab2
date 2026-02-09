import express from "express";
import videosRouter from "./videos/videos.routes";

const app = express();

app.use(express.json());

app.use("/videos", videosRouter);

const PORT = process.env.PORT || 80;
app.listen(PORT, () => {
    console.log(`Server is running: http://localhost:${PORT}`);
})