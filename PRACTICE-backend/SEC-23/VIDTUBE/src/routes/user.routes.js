import { Router } from "express";
import { byRefreshTokenGenrateNewAccessToken, loginUser, registerUser } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middlewares.js"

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

export default router