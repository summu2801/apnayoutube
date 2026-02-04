import mongoose from "mongoose"
import {Comment} from "../models/comment.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getVideoComments = asyncHandler(async (req, res) => {
    //TODO: get all comments for a video
    const {videoId} = req.params
    const {page = 1, limit = 10} = req.query

    if(!videoId){
        throw new ApiError(400,"video not found")
    }
    const getComment=await Comment.aggregate([
        {
            $match:{
                video:new mongoose.Types.ObjectId(videoId)
            }
        },
        {
            $lookup:{
                from:"users",
                localField:"user",
                foreignField:"_id",
                as:"userInfo"
            }
        },
        {
            $addFields:{
                user:{
                    $arrayElemAt:["$userInfo",0]
                }
            }
        },
        {
      $project: {
        text: 1,
        createdAt: 1,
        "user.username": 1,
        "user.avatar": 1
      }
    },
     // 5️⃣ Pagination
    { $skip: parseInt(skip) },
    { $limit: parseInt(limit) }
  ]);

  return res.status(200).json(
    new ApiResponse(200, getComment, "Comments fetched successfully")
  );
        

})

const addComment = asyncHandler(async (req, res) => {
    // TODO: add a comment to a video
    /*
    neeed videoId
    need user id
    get comment from the user and make an object then store in db 
    sent respond comment saved successfully
    */
   const {videoId}=req.params
   const userId=req.user?._id
   const {content}=req.body
   if(!videoId || !content){
    throw new ApiError("videoId and content are required");
   }
   const comment=await Comment.create({
    content,
    video:videoId,
    owner:userId
   });
   return res
   .status(201)
   .json(new ApiResponse(201,comment,"Comment added successfully"))
         
})

const updateComment = asyncHandler(async (req, res) => {
    // TODO: update a comment
    /*
    u need the videoid and userid then in comment section search user id then find its comment and then update comment with new content
    */
    const {commentId}=req.params
    const {content}=req.body
    const userId=req.user._id
    if(!commentId || !content){
    throw new ApiError(400,"commentId is required");
    }
    const comment=await Comment.findById(commentId)
    if(!comment){
        throw new ApiError(400,"commentid not exist")
    }

    //check owner
    if(comment.owner.tostring()!=userId){
        throw new ApiError(403, "You are not authorized to update this comment");
    }
    const updateComment=await Comment.findByIdAndUpdate(
        commentId,
        {$set:{content}},
        {new:true}
    );

    if(!updateComment)throw new ApiError(400,"comment not found");

    return res
    .status(200)
    .json(new ApiResponse(200,updateComment,"comment updated successfully"));
})

const deleteComment = asyncHandler(async (req, res) => {
    // TODO: delete a comment
    const {commentId}=req.params;
    const userId=req.user._id

    if (!commentId) {
        throw new ApiError(400, "Comment ID is required");
    }
    const comment=await Comment.findById(commentId)
    if(!comment){
        throw new ApiError(400,"commentid not exist")
    }

    //check owner
    if(comment.owner.tostring()!=userId){
        throw new ApiError(403, "You are not authorized to update this comment");
    }
    const deleteComment=await Comment.findByIdAndDelete(
        commentId,
    );
    if(!deleteComment)throw new ApiError(400,"comment not found");
    
    return res
    .status(200)
    .json(
        new ApiResponse(200,"Comment deleted successfully")
    )

})

export {
    getVideoComments, 
    addComment, 
    updateComment,
    deleteComment
}


//before add fields getvideoComment look like this
/*
{
  "_id": "64f5a9d3...",
  "title": "My Video",
  "userInfo": [
    { "fullName": "Beauty Gupta", "username": "beauty123", "avatar": "avatar.jpg" }
  ]
}


after adding-------------------
{
  "_id": "64f5a9d3...",
  "title": "My Video",
  "user": {
    "fullName": "Beauty Gupta",
    "username": "beauty123",
    "avatar": "avatar.jpg"
  }
}

*/