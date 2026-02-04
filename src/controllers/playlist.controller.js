import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const createPlaylist = asyncHandler(async (req, res) => {
    const {name, description} = req.body
    if(name.trim()=="" || description.trim()==""){
        throw new ApiError(400,"name and description required")
    }
    const {videoId}=req.params
    if(!videoId){
        throw new ApiError(400,"videoId required")
    }
    const owner=req.user._id
    //TODO: create playlist
    const playlistCreated=await Playlist.create({
        name:name.trim(),
        description:description.trim(),
        videos:[videoId],
        owner
    }
    )

    return res
    .status(200)
    .json(
        new ApiResponse(200,playlistCreated,"playlistCreated succesfully")
    )

})

const getUserPlaylists = asyncHandler(async (req, res) => {
    const {userId} = req.params
    if(!userId){
        throw new ApiError(400,"userid invalid")
    }
    //TODO: get user playlists
    const UserPlaylists=await Playlist.find({owner:userId})
    if(!UserPlaylists || UserPlaylists.length==0){
        throw new ApiError(400,"UserPlaylist not exist");
    }

    return res
    .status(200)
    .json(new ApiResponse(200, UserPlaylists, "User playlist fetched successfully"));
})

const getPlaylistById = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    //TODO: get playlist by id
    if(!playlistId){
        throw new ApiError(400,"playlistId invalid")
    }
    //TODO: get user playlists
    const UserPlaylists=await Playlist.findById(playlistId)
    if(!UserPlaylists){
        throw new ApiError(400,"UserPlaylist not exist");
    }

    return res
    .status(200)
    .json(new ApiResponse(200, UserPlaylists, "User playlist fetched successfully"));

})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params;

    if (!playlistId || !videoId) {
        throw new ApiError(400, "Both playlistId and videoId are required");
    }

    const userPlaylist = await Playlist.findById(playlistId);

    if (!userPlaylist) {
        throw new ApiError(404, "Playlist not found");
    }

    // Add videoId to the videos array (avoid duplicates)
    if (!userPlaylist.videos.includes(videoId)) {
        userPlaylist.videos.push(videoId);
        await userPlaylist.save({ validateBeforeSave: false });
    } else {
        throw new ApiError(400, "Video already exists in the playlist");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, userPlaylist, "Video added to playlist successfully"));
});


const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params
    // TODO: remove video from playlist
    if (!playlistId || !videoId) {
        throw new ApiError(400, "Both playlistId and videoId are required");
    }

    const userPlaylist = await Playlist.findById(playlistId);

    if (!userPlaylist) {
        throw new ApiError(404, "Playlist not found");
    }

    // Add videoId to the videos array (avoid duplicates)
    if (userPlaylist.videos.includes(videoId)) {
        userPlaylist.videos.pull(videoId);
        await userPlaylist.save({ validateBeforeSave: false });
    } else {
        throw new ApiError(400, "Video not exists in the playlist");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, userPlaylist, "Video removed from playlist successfully"));



})

const deletePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    // TODO: delete playlist
    if(!playlistId){
        throw new ApiError(400,"playlistId invalid")
    }
    //TODO: get user playlists
    const UserPlaylists=await Playlist.findById(playlistId)
    if(!UserPlaylists){
        throw new ApiError(400,"UserPlaylist not exist");
    }
    await UserPlaylists.deleteOne();

    return res
    .status(200)
    .json(new ApiResponse(200, "User playlist deletd successfully"));


})

const updatePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    const {name, description} = req.body
    //TODO: update playlist
    if(!playlistId){
        throw new ApiError(400,"playlistId invalid")
    }

    const updatePlaylist=await Playlist.findByIdAndUpdate(
        playlistId,
        {
            name,
            description
        },
        { new: true}
    )
    if(!updatePlaylist){
        throw new ApiError(400,"Playlist not exist");
    }
    return res
    .status(200)
    .json(new ApiResponse(200,updatePlaylist, "User playlist updated successfully"));
})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}