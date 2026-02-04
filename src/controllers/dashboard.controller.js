import mongoose from "mongoose"
import {Video} from "../models/video.model.js"
import {Subscription} from "../models/subscription.model.js"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import { User } from "../models/user.model.js"

const getChannelStats = asyncHandler(async (req, res) => {
    // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.
    const {channelId}=req.params
    if(!channelId){
        throw new ApiError(400,"channeliD n ot valid")
    }
    //find total videos fst
    const userId=await User.findById(channelId)
    if(!userId){
        throw new ApiError(400,"channeliD not exist")
    }
    
    const channel = await Video.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.user._id),
            },
        },
        {
            $lookup: {
                from: "videos",
                localField: "_id",
                foreignField: "owner",
                as: "allVideos",
                pipeline: [
                {
                    $lookup: {
                    from: "likes",
                    localField: "_id",
                    foreignField: "video",
                    as: "likes",
                    },
                },
                ],
            },
        },
        {
            $lookup: {
                from: "videos",
                localField: "_id",
                foreignField: "owner",
                as: "allVideos",
                pipeline: [
                {
                    $lookup: {
                    from: "likes",
                    localField: "_id",
                    foreignField: "video",
                    as: "likes",
                    },
                },
                ],
            },
        },
        {
            $addFields: {
                totalVideos: { $size: "$allVideos" },
                totalViews: {
                    $sum: "$allVideos.views",
                },
                subscribersCount: {
                    $size: "$subscribers"
                },
                $sum: {
                    $map: {
                        input: "$allVideos",
                        as: "video",
                        in: {
                            $size: { $ifNull: ["$$video.likes", []] },
                        },
                    },
                },
            },
            
        },
        {
            $project: {
                
                allVideos: 0,
                subscriptions: 0,
                password: 0,
                email: 0,
            },
        },
    ])
     if (!channelDetails.length) {
        throw new ApiError(404, "Channel not found");
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, channelDetails[0], "Channel stats fetched")
    );


})

const getChannelVideos = asyncHandler(async (req, res) => {
    // TODO: Get all the videos uploaded by the channel
    const videos = await Video.find({
        owner: req.user?._id,
    });

    if(!videos){
        throw new ApiError(400, "Video not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, "Channel videos fetched successfully", videos));
})

export {
    getChannelStats, 
    getChannelVideos
    }