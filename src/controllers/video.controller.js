import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"


const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    //TODO: get all videos based on query, sort, pagination
    const pageNum=parseInt(page);
    const limitNum=parseInt(limit);
    const sortDirection=sortType==="asc"?1:-1;
    //build dynamic match cond
    const matchStage={};
    //if searching by title
    if(query){
        matchStage.title={$regex:query,$options:"i"};  
        /*“If the user searched for ‘music’,
return all videos whose title contains the word ‘music’,
no matter uppercase or lowercase.”*/ 
    }
    if(userId)matchStage.owner=ObjectId(userId);

    const videos=await Video.aggregate([
        {
            $match:matchStage

        },
        {
            $lookup:{
                from:"users",
                localField:"owner",
                foreignField:"_id",
                as:"owner",
                pipeline:[
                    {
                        $project:{
                            fullName:1,
                            username:1,
                            avatar:1,
                        },

                    },
                ],
            },
        },
        {
            $addFields:{
                owner:{$first:"$owner"},
            },
        },
        {$sort:{[sortBy]:sortDirection}},

        //pagination

        {$skip:(pageNum-1)*limitNum},
        {$limit:limitNum},
    ]);
    const totalCount = await Video.countDocuments(matchStage);
    return res.status(200).json({
    success: true,
    message: "Videos fetched successfully",
    data: {
      videos,
      totalPages: Math.ceil(totalCount / limitNum),
      currentPage: pageNum,
    },
  });
})

const publishAllVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body
    // TODO: get video, upload to cloudinary, create video
    const videoFile=req.files?.videoFile?.[0]?.path;
    const thumbnailFile=req.files?.thumbnail?.[0]?.path;
    if(!thumbnailFile || !videoFile){
        throw new ApiError(400,"file required")
    }
    const videoFileUrl=await uploadOnCloudinary(videoFile)
    const thumbnailFileUrl=await uploadOnCloudinary(thumbnailFile)

    if(!videoFileUrl){
        throw new ApiError(500,"error while uploading n cloudinary")
    }

    if(!thumbnailFileUrl){
        throw new ApiError(500,"error while uploading on cloudinary")
    }
    const duration_video=Number(videoFileUrl.duration.toFixed(0))
    const newVideo=await Video.create({
        title,
        description,
        owner:req.user._id,
        videoFile:videoFileUrl.url,
        thumbnail:thumbnailFileUrl.url,
        duration:duration_video

    });

    res
    .status(200)
    .json(
        new ApiResponse(200,newVideo,"Video uploaded successfully")
    )
})

const getVideoById = asyncHandler(async (req, res) => {
    const { id } = req.params
    //TODO: get video by id
    if(!id){
        throw new ApiError(400,"videoId is required")
    }
    const video=await Video.findById(id).populate("owner","fullname username avatar")  //Here, owner is just an ID pointing to a User document..populate() tells Mongoose:“Replace this ObjectId with the actual document from the referenced collection.”

    if(!video){
        throw new ApiError(400,"videoId dont exist")
    }
    res.status(200).json({
    success: true,
    message: "Video fetched successfully",
    data: video
  });
})

const updateVideo = asyncHandler(async (req, res) => {
    const { id } = req.params
    //TODO: update video details like title, description, thumbnail
    const {title,description,thumbnail}=req.body
    if (!title.trim() || !description.trim() || !thumbnail.trim()) {
        throw new ApiError(400, "All fields are required");
    }
    if(!id){
        throw new ApiError(400,"video is not found")
    }

    const video = await Video.findByIdAndUpdate(
            id,
            {
                $set: {
                    title,
                    description,
                    thumbnail
                }
            },
            {new: true}
            
    )
    return res
    .status(200)
    .json(new ApiResponse(200, video, "video details updated successfully"))
})

const deleteVideo = asyncHandler(async (req, res) => {
    const { id } = req.params
    //TODO: delete video
    if(!id){
        throw new ApiError(400,"video is not found")
    }
    const videoNotFound = await Video.findByIdAndDelete(id)
    if(!videoNotFound){
        throw new ApiError(400,"video not found")
    }
    return res
    .status(200)
    .json(new ApiResponse(200, videoNotFound, "video deleted successfully"))
})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    if(!videoId){
        throw new ApiError(400,"videoid is invalid")
    }
    const foundVideo=await Video.findById(videoId)
    if(!foundVideo){
        throw new ApiError(400,"video not found")
    }
    foundVideo.isPublished=!foundVideo.isPublished
    await foundVideo.save()
    return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        foundVideo,
        `Video is now ${foundVideo.isPublished ? "Published" : "Unpublished"} successfully`
      )
    );

})

export {
    getAllVideos,
    publishAllVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}