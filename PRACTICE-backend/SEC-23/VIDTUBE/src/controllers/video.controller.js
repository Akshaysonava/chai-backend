import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Video } from "../models/video.model.js";
import {
  uploadOnCoudinary,
  deleteFromCloudinary,
} from "../utils/cloudinary.js";

const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description, duration, views } = req.body;
  // TODO: get video, upload to cloudinary, create video

  // validation
  if (
    [title, description, duration, views].some((field) => field?.trim() === "")
  ) {
    throw new ApiError(400, "All Fields are required");
  }

  const existedUser = await Video.findOne({
    $or: [{ title }, { description }],
  });

  if (existedUser) {
    throw new ApiError(400, "User with tilte or decription  already exists ");
  }

  const videoPath = req.files?.videoFile?.[0].path;
  const thumbnailPath = req.files?.thumbnail?.[0].path;

  if (!videoPath) {
    throw new ApiError(400, "Video file is missing ");
  }

  let videoFile;
  try {
    videoFile = await uploadOnCoudinary(videoPath);
    console.log("Uploaded video", videoFile);
  } catch (error) {
    console.log("Error uploading video ", error);
    throw new ApiError(500, "Failed to upload videooo");
  }

  let thumbnail;
  try {
    thumbnail = await uploadOnCoudinary(thumbnailPath);
    console.log("Uploaded tumbnail ", thumbnailPath);
  } catch (error) {
    console.log("Error uploading thumbnail ", error);
    throw new ApiError(500, "Failed to upload thumbNaill ");
  }
try {
    
      const video = await Video.create({
        title,
        description,
        views,
        duration,
        videoFile: videoFile.url,
        thumbnail: thumbnail?.url || "",
        isPublished: true
      });
    
      const uploadedVideo = await Video.findById(video._id);
    
      if (!uploadedVideo) {
        throw new ApiError(500, "Something went wrong  while Publish a Video  ");
      }
    
       return res
            .status(201)
            .json(new ApiResponse(200, uploadedVideo, "Video Publish successfully "));
    
} catch (error) {
     console.log("Publish Video  failed", error);

     
    if (videoFile) {
      await deleteFromCloudinary(videoFile.public_id);
    }

    // await deleteFromCloudinary(avatar.public_id);

    if (thumbnail) {
      await deleteFromCloudinary(thumbnail.public_id);
    }

    throw new ApiError(
      500,
      "Something went wrong while publish a video and video  were deleted "
    );
}

});

export { publishAVideo };
