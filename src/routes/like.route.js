import { Router } from "express";
import {toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos} from "../controllers/like.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js";
const router=Router()

router.route("/").get(verifyJWT,getLikedVideos)

//publish a new video need login and file to upload
router.route("/tweet/:tweetId").post(verifyJWT,toggleTweetLike);

router.route("/comment/:commentId").post(verifyJWT,toggleCommentLike);

router.route("/video/:videoId").post(verifyJWT, toggleVideoLike);


export default router