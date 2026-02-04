import mongoose, { isValidObjectId } from "mongoose"
import {Tweet} from "../models/tweet.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const createTweet = asyncHandler(async (req, res) => {
    //TODO: create tweet
    const owner=req.user?._id
    const {content}=req.body
    if(!owner){
        throw new ApiError("user should be logged into tweet message")
    }
    if(!content.trim()){
        throw new ApiError(400, "Content field is required");
    }

    const tweet=await Tweet.create(
        {content,
        owner}
    )

    return res
   .status(201)
   .json(new ApiResponse(201,tweet,"tweet added successfully"))   
})

const getUserTweets = asyncHandler(async (req, res) => {
    // TODO: get user tweets
    const {userId}=req.params;

    if(!userId){
        throw new ApiError(400,"user not exist")
    }
    const getAllTweet=await Tweet.find({owner:userId}).sort({createdAt:-1});
    return res
    .status(200)
    .json(new ApiResponse(200, getAllTweet, "User tweets fetched successfully"));

})

const updateTweet = asyncHandler(async (req, res) => {
    //TODO: update tweet
    const {tweetId}=req.params
    const {content}=req.body
    if(!content || !content.trim()==""){
        throw new ApiError(400,"content is required")
    }
    if(!tweetId){
        throw new ApiError(400,"user must be login")
    }
    const updatedTweet=await Tweet.findByIdAndUpdate(
        tweetId,
        {$set:{content}},
        {new:true}
    )
    if(!updatedTweet)throw new ApiError(400,"tweet not found");

    return res
    .status(200)
    .json(new ApiResponse(200,updatedTweet,"tweet updated successfully"));
})

const deleteTweet = asyncHandler(async (req, res) => {
    //TODO: delete tweet
    const tweetId=req.user?._id;
    if (!tweetId) {
        throw new ApiError(400, "Comment ID is required");
    }
    const deleteComment=await Comment.findByIdAndDelete(
        tweetId,
    );
    if(!deleteComment)throw new ApiError(400,"comment not found");
    
    return res
    .status(200)
    .json(
        new ApiResponse(200,"Comment deleted successfully")
    )
})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}