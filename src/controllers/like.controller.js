import mongoose, {isValidObjectId} from "mongoose"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const toggleVideoLike = asyncHandler(async (req, res) => {
    const {videoId} = req.params
    //TODO: toggle like on video
    if(!videoId){
        throw new ApiError(400,"video required")
    }
    const LikeObject=await Like.find({video:videoId})
    if(!LikeObject){
        throw new ApiError(400,"video not found")
    }
    if (!Array.isArray(LikeObject.likedBy)) {
        LikeObject.likedBy = [];
    }
    //always be mindful as likeobj must be an array as many user like that obj
    const idx=LikeObject.likedBy.indexOf(req.user._id)
    if(idx!=-1){
        //remove
        LikeObject.likedBy.splice(idx,1)

    }
    else{
        //add
        LikeObject.likedBy.push(req.user._id)
    }

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "toggle like successfully successfully"))

})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const {commentId} = req.params
    //TODO: toggle like on comment
    if(!commentId){
        throw new ApiError(400,"commentid required")
    }
    const LikeObject=await Like.find({comment:commentId})
    if(!LikeObject){
        throw new ApiError(400,"comment not found")
    }
    if (!Array.isArray(LikeObject.likedBy)) {
        LikeObject.likedBy = [];
    }
    //always be mindful as likeobj must be an array as many user like that obj
    const idx=LikeObject.likedBy.indexOf(req.user._id)
    if(idx!=-1){
        //remove
        LikeObject.likedBy.splice(idx,1)
    }
    else{
        //add
        LikeObject.likedBy.push(req.user._id)
    }

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "toggle like successfully successfully"))
})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const {tweetId} = req.params
    //TODO: toggle like on tweet
    if(!tweetId){
        throw new ApiError(400,"tweetId required")
    }
    const LikeObject=await Like.find({tweet:tweetId})
    if(!LikeObject){
        throw new ApiError(400,"tweet not found")
    }
    if (!Array.isArray(LikeObject.likedBy)) {
        LikeObject.likedBy = [];
    }
    //always be mindful as likeobj must be an array as many user like that obj
    const idx=LikeObject.likedBy.indexOf(req.user._id)
    if(idx!=-1){
        //remove
        LikeObject.likedBy.splice(idx,1)
    }
    else{
        //add
        LikeObject.likedBy.push(req.user._id)
    }

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "toggle like successfully successfully"))
}
)

const getLikedVideos = asyncHandler(async (req, res) => {
    //TODO: get all liked videos
    const user=req.user._id
    const LikeVideos=await Like.find({likedBy:user})
    if(!LikeVideos){
        throw new ApiError(400,"user dont exist")
    }
        // Extract only video IDs
    const videos = LikeVideos.map(like => like.video);
    return res
    .status(200)
    .json(new ApiResponse(200,videos,"all video fetch succesfully")) 
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}