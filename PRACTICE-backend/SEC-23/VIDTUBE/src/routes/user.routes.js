import { Router } from "express";
import { byRefreshTokenGenrateNewAccessToken, logoutUser, loginUser, registerUser } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middlewares.js"
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router  = Router()

router.route("/register").post(
    upload.fields([
        {
            name: 'avatar',
            maxCount: 1
        },
        {
            name: "coverImage",
            maxCount : 1
        }
    ]),
    registerUser)

router.route("/login").get(loginUser)

router.route("/genNewAccessToken").get(byRefreshTokenGenrateNewAccessToken)

// secured Routs 

router.route("/logout").post(verifyJWT, logoutUser)

export default router