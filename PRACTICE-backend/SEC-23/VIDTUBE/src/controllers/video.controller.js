import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Video } from "../models/video.model.js";
import {
  uploadOnCoudinary,
  deleteFromCloudinary,
} from "../utils/cloudinary.js";
import mongoose from "mongoose";

const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description,  views } = req.body;
  // TODO: get video, upload to cloudinary, create video

  // validation
  if (
    [title, description,  views].some((field) => field?.trim() === "")
  ) {
    throw new ApiError(400, "All Fields are required");
  }

  //  console.log("all request", req.files);
  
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
    // console.log("Uploaded video", videoFile);
    console.log(" video details", videoFile);
  } catch (error) {
    console.log("Error uploading video ", error);
    throw new ApiError(500, "Failed to upload videooo");
  }

  let thumbnail;
  try {
    thumbnail = await uploadOnCoudinary(thumbnailPath);
    // console.log("Uploaded tumbnail ", thumbnailPath);
  } catch (error) {
    console.log("Error uploading thumbnail ", error);
    throw new ApiError(500, "Failed to upload thumbNaill ");
  }
  try {
    const video = await Video.create({
      title,
      description,
      views,
      duration: videoFile.duration,
      videoFilePublicId: videoFile.public_id,
      videoFile: videoFile.url,
      thumbnail: thumbnail?.url || "",
      isPublished: true,
    });

    const uploadedVideo = await Video.findById(video._id);

    if (!uploadedVideo) {
      throw new ApiError(500, "Something went wrong  while Publish a Video  ");
    }

    console.log(uploadedVideo);
    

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

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  //TODO: get video by id

  if (!videoId) {
    throw new ApiError(400, "VideoId Is must be provided ");
  }

  console.log(mongoose.isValidObjectId(videoId));
  
  // Validate MongoDB ObjectId
  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid VideoId");
  }

  const videoFound = await Video.findById(videoId);

  if (!videoFound) {
    throw new ApiError(400, "video this videoId has not present   ");
  }

  if (!videoFound.isPublished) {
    throw new ApiError(400, "video this videoId is not published yet  ");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, videoFound, "Video Found successfully"));
});

const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  //TODO: update video details like title, description, thumbnail

  if (!videoId) {
    throw new ApiError(400, "VideoId Is must be provided ");
  }

  // Validate MongoDB ObjectId
  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid VideoId");
  }

  const videoPath = req.file?.path;

  if (!videoPath) {
    throw new ApiError(400, "file is require ");
  }

  const videoFile = await uploadOnCoudinary(videoPath);

  if (!videoFile.url) {
    throw new ApiError(500, "Somthing went wrong wihle uploading videoFile");
  }

  const video = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: {
        videoFile: videoFile.url,
        duration: videoFile.duration,
      },
    },
    {
      new: true,
    }
  );

  res
    .status(200)
    .json(new ApiResponse(200, video, "Your video is upadated sucessfully "));
});

const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  //TODO: delete video

   if (!videoId) {
    throw new ApiError(400, "VideoId Is must be provided ");
  }

  // Validate MongoDB ObjectId
  if (!mongoose.isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid VideoId");
  }


   // Find video in MongoDB
  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  // Delete video from Cloudinary
  const videoDelete = await deleteFromCloudinary(
    video.videoFilePublicId,  "video"
  );
  
  
  if (!videoDelete || videoDelete.result !== "ok") {
    throw new ApiError(
      500,
      "Something went wrong while deleting video from Cloudinary"
    );
  }
  
  // Delete video record from MongoDB
  await Video.findByIdAndDelete(videoId);
  
//   // additoinal
// console.log("PUBLIC ID:", response.public_id);
// console.log("RESOURCE TYPE:", response.resource_type);
// console.log("FORMAT:", response.format);

  return res.status(200).json(
    new ApiResponse(
      200,
      video,
      "Video deleted successfully"
    )
  );
  

});

 
   


export { publishAVideo, getVideoById, updateVideo, deleteVideo };
