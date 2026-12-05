import { Router } from "express";
import { getVideoById, publishAVideo, updateVideo } from "../controllers/video.controller.js";
import { upload } from "../middlewares/multer.middlewares.js";

const router = Router();

router.route("/publishVideo").post(
  upload.fields([
    {
      name: "videoFile",
      maxCount: 1,
    },
    {
      name: "thumbnail",
      maxCount: 1,
    },
  ]),
  publishAVideo
);

router.route("/v/:videoId").get(getVideoById)

router.route("/videoUpadte/:videoId").patch(upload.single("videoFile"),  updateVideo)

export default router;