import { Router } from "express";
import {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
} from "../controllers/playlist.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

// Create new playlist
router.route("/").post(verifyJWT, createPlaylist);

// Get all playlists of a specific user
router.route("/user/:userId").get(verifyJWT, getUserPlaylists);

// Get a specific playlist by ID
router.route("/playlist/:playlistId").get(verifyJWT, getPlaylistById);

// Add a video to a playlist
router.route("/playlist/:playlistId/:videoId").post(verifyJWT, addVideoToPlaylist);

// Remove a video from a playlist
router.route("/playlist/:playlistId/:videoId").delete(verifyJWT, removeVideoFromPlaylist);

// Update playlist details (name, description)
router.route("/playlist/:playlistId").patch(verifyJWT, updatePlaylist);

// Delete playlist
router.route("/playlist/:playlistId").delete(verifyJWT, deletePlaylist);

export default router;
