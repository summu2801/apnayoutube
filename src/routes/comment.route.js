import { Router } from "express";
import {getVideoComments, 
    addComment, 
    updateComment,
    deleteComment} from "../controllers/comment.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js";
const router=Router()

router.route("/:videoId").get(getVideoComments)

//publish a new video need login and file to upload
router.route("/:videoId").post(verifyJWT,addComment);

router.route("/c/:commentId").patch(verifyJWT,updateComment);

// 🟢 Delete video
router.route("/c/:commentId").delete(verifyJWT, deleteComment);


export default router