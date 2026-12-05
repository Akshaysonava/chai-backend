import { Router } from "express";
import {
  byRefreshTokenGenrateNewAccessToken,
  logoutUser,
  loginUser,
  registerUser,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDetails,
  updateUserAvatar,
  upadateUserCoverImage,
  getUserChannelprofile,
  getWatchHistory,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = Router();

router.route("/register").post(
  upload.fields([
    {
      name: "avatar",
      maxCount: 1,
    },
    {
      name: "coverImage",
      maxCount: 1,
    },
  ]),
  registerUser
);

router.route("/login").get(loginUser);

router.route("/genNewAccessToken").get(byRefreshTokenGenrateNewAccessToken);

// secured Routs

router.route("/logout").get(verifyJWT, logoutUser);
router.route("/changePassword").post(verifyJWT, changeCurrentPassword);
router.route("/currentUser").get(verifyJWT, getCurrentUser);
router.route("/updateDetails").post(verifyJWT, updateAccountDetails);
router
  .route("/updateAvatar")
  .post(upload.single("avatar"), verifyJWT, updateUserAvatar);
router
  .route("/updatecoverImage")
  .post(upload.single("coverImage"), verifyJWT, upadateUserCoverImage);

// complex routes
router.route("/channelProfile/:username").get(verifyJWT, getUserChannelprofile);
router.route("/getwatchHistory").get(verifyJWT, getWatchHistory);



export default router;
