import { Router } from "express";
import {createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet} from "../controllers/tweet.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js";
const router=Router()

router.route("/user/:userId").get(getUserTweets)

//publish a new video need login and file to upload
router.route("/").post(verifyJWT,createTweet);

router.route("/c/:tweetId").patch(verifyJWT,updateTweet);

// 🟢 Delete video
router.route("/c/:tweetId").delete(verifyJWT, deleteTweet);


export default router