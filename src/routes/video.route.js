import { Router } from "express";
import {getAllVideos,
    publishAllVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus} from "../controllers/video.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";
const router=Router()

router.route("/").get(verifyJWT,getAllVideos)

//publish a new video need login and file to upload
router.route("/").post(
    verifyJWT,
    upload.fields([
        {name:"videoFile",maxCount:1},
        {name:"thumbnail",maxCount:1}
    ]
    ),
    publishAllVideo
);

router.route("/:id").get(verifyJWT,getVideoById);
router.route("/:id").patch(verifyJWT,upload.single("thumbnail"),updateVideo)

// 🟢 Delete video
router.route("/:id").delete(verifyJWT, deleteVideo);

// 🟢 Toggle publish/unpublish
router.route("/:id/toggle").patch(verifyJWT, togglePublishStatus);

export default router

/*
:id means → “a variable part in the URL”

In Express (and almost every backend framework),
anything that starts with a colon (:) inside the route path
is treated as a dynamic parameter — something that will change per request.
*/