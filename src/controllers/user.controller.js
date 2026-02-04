import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { User} from "../models/user.model.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"
import mongoose from "mongoose";


const generateAccessAndRefereshTokens = async(userId) =>{
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return {accessToken, refreshToken}


    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating referesh and access token")
    }
}

const registerUser = asyncHandler( async (req, res) => {
    // get user details from frontend
    // validation - not empty
    // check if user already exists: username, email
    // check for images, check for avatar
    // upload them to cloudinary, avatar
    // create user object - create entry in db
    // remove password and refresh token field from response
    // check for user creation
    // return res


    const {fullName, email, username, password } = req.body
    //console.log("email: ", email);

    if (
        [fullName, email, username, password].some((field) => field?.trim() === "")
    ) {
        throw new ApiError(400, "All fields are required")
    }

    const existedUser = await User.findOne({
        $or: [
            { username },
            { email }
        ]
    })

    if (existedUser) {
        throw new ApiError(409, "User with email or username already exists")
    }
    //console.log(req.files);

    const avatarLocalPath = req.files?.avatar[0]?.path;
    //const coverImageLocalPath = req.files?.coverImage[0]?.path;

    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path
    }
    

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!avatar) {
        throw new ApiError(400, "Avatar file is required")
    }
   

    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email, 
        password,
        username: username.toLowerCase()
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "User registered Successfully")
    )

} )

const loginUser = asyncHandler(async (req, res) =>{
    // req body -> data
    // username or email
    //find the user
    //password check
    //access and referesh token
    //send cookie

    const {email, username, password} = req.body
    console.log(email);

    if (!username && !email) {
        throw new ApiError(400, "username or email is required")
    }
    
    // Here is an alternative of above code based on logic discussed in video:
    // if (!(username || email)) {
    //     throw new ApiError(400, "username or email is required")
        
    // }

    const user = await User.findOne({
        $or: [{username}, {email}]
    })

    if (!user) {
        throw new ApiError(404, "User does not exist")
    }

   const isPasswordValid = await user.isPasswordCorrect(password)

    if (!isPasswordValid) {
    throw new ApiError(401, "Invalid user credentials")
    }

   const {accessToken, refreshToken} = await generateAccessAndRefereshTokens(user._id)

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(
            200, 
            {
                user: loggedInUser, accessToken, refreshToken
            },
            "User logged In Successfully"
        )
    )

})

const logoutUser = asyncHandler(async(req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1 // this removes the field from document
            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    } //this is imp to send to ensure that accesstoken and refreshtoken clear properly

    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out"))
})
//time when accesstoken expire refreshToken manage it ensuring userlogged in

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(401, "unauthorized request")
    }

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
    
        const user = await User.findById(decodedToken?._id)
    
        if (!user) {
            throw new ApiError(401, "Invalid refresh token")
        }
    
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token is expired or used")
            
        }
    
        const options = {
            httpOnly: true,
            secure: true
        }
    
        const {accessToken, newRefreshToken} = await generateAccessAndRefereshTokens(user._id)
    
        return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(
            new ApiResponse(
                200, 
                {accessToken, refreshToken: newRefreshToken},
                "Access token refreshed"
            )
        )
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh token")
    }

})


const changeCurrentPassword = asyncHandler(async(req, res) => {
    const {oldPassword, newPassword} = req.body

    

    const user = await User.findById(req.user?._id)
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Invalid old password")
    }

    user.password = newPassword
    await user.save({validateBeforeSave: false})

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"))
})


const getCurrentUser = asyncHandler(async(req, res) => {
    return res
    .status(200)
    .json(new ApiResponse(
        200,
        req.user,
        "User fetched successfully"
    ))
})

const updateAccountDetails = asyncHandler(async(req, res) => {
    const {fullName, email} = req.body

    if (!fullName || !email) {
        throw new ApiError(400, "All fields are required")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                fullName,
                email: email
            }
        },
        {new: true}  //give me data only after update
        
    ).select("-password")

    return res
    .status(200)
    .json(new ApiResponse(200, user, "Account details updated successfully"))
});

const updateUserAvatar = asyncHandler(async(req, res) => {
    const avatarLocalPath = req.file?.path

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is missing")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath)

    if (!avatar.url) {
        throw new ApiError(400, "Error while uploading on avatar")
        
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                avatar: avatar.url
            }
        },
        {new: true}
    ).select("-password")

    return res
    .status(200)
    .json(
        new ApiResponse(200, user, "Avatar image updated successfully")
    )
})

const updateUserCoverImage = asyncHandler(async(req, res) => {
    const coverImageLocalPath = req.file?.path

    if (!coverImageLocalPath) {
        throw new ApiError(400, "Cover image file is missing")
    }

    //TODO: delete old image - assignment


    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!coverImage.url) {
        throw new ApiError(400, "Error while uploading on avatar")
        
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                coverImage: coverImage.url
            }
        },
        {new: true}
    ).select("-password")

    return res
    .status(200)
    .json(
        new ApiResponse(200, user, "Cover image updated successfully")
    )
})


const getUserChannelProfile = asyncHandler(async(req, res) => {
    const {username} = req.params

    if (!username?.trim()) {
        throw new ApiError(400, "username is missing")
    }

    const channel = await User.aggregate([
        {
            $match: {
                username: username?.toLowerCase()
            }
        },
        {
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foreignField: "channel",
                as: "subscribers"
            }
        },
        {
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foreignField: "subscriber",
                as: "subscribedTo"
            }
        },
        {
            $addFields: {
                subscribersCount: {
                    $size: "$subscribers"
                },
                channelsSubscribedToCount: {
                    $size: "$subscribedTo"
                },
                isSubscribed: {
                    $cond: {
                        if: {$in: [req.user?._id, "$subscribers.subscriber"]},
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project: {
                fullName: 1,
                username: 1,
                subscribersCount: 1,
                channelsSubscribedToCount: 1,
                isSubscribed: 1,
                avatar: 1,
                coverImage: 1,
                email: 1

            }
        }
    ])

    if (!channel?.length) {
        throw new ApiError(404, "channel does not exists")
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, channel[0], "User channel fetched successfully")
    )
})

const getWatchHistory = asyncHandler(async(req, res) => {
    const user = await User.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup: {    //$lookup returns an array (even if there’s only one owner).
                from: "videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline: [
                                {
                                    $project: {
                                        fullName: 1,
                                        username: 1,
                                        avatar: 1
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $addFields:{  //takes the first element from that array.
                            owner:{
                                $first: "$owner"
                            }
                        }
                    }
                ]
            }
        }
    ])

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            user[0].watchHistory,
            "Watch history fetched successfully"
        )
    )
})


export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage,
    getUserChannelProfile,
    getWatchHistory
}


/*
$match Stage

1.Filters the User collection for documents where username matches the requested username (case-insensitive via toLowerCase()).

Ensures that only the relevant user document is processed in subsequent stages.

2.First $lookup Stage (Subscribers)

Performs a left outer join with the subscriptions collection to find all documents where the channel field matches the user’s _id.

Resulting array is stored in subscribers.

Effectively builds the list of all users subscribed to this channel.

3.Second $lookup Stage (Subscribed Channels)

Another left outer join with the subscriptions collection, this time matching where subscriber equals the user’s _id.

Resulting array is stored in subscribedTo.

This represents all channels the user has subscribed to.

4.Step-by-Step Technical Explanation

$in operator

Syntax: { $in: [ <value>, <array> ] }

It checks whether a specific value exists in an array.

In your case:

<value> = req.user?._id → the currently logged-in user’s MongoDB ObjectId.

<array> = "$subscribers.subscriber" → all subscriber values inside the subscribers array returned from the first $lookup.

⚡ This means: “Is the logged-in user’s _id present in the list of subscribers for this channel?”

5.$project Stage

Selects only the necessary fields to return in the API response.

Removes internal arrays like subscribers and subscribedTo to reduce payload size.

Includes derived fields (subscriberCount, channelsIsSubscribedToCount, isSubscribed) alongside standard profile info (fullName, username, avatar, coverImage, email).



Key Technical Points

Multiple $lookup operations allow joining the subscriptions collection twice for two different roles: channel and subscriber.

Derived fields like counts and boolean flags are computed using $size and $cond/$in.

Pipeline efficiency: $match is used first to reduce the number of documents entering expensive $lookup stages.

Projection ensures that only relevant data is returned to the client, optimizing network usage.
*/


/*<!---aggregation pipeline---------------*/
/*
📓 MongoDB Aggregation Pipeline – YouTube Channel Example Notes
1️⃣ Concept

Aggregation Pipeline = a conveyor belt for documents.

Each stage: transforms, filters, or analyzes documents and passes to the next stage.

SQL analogy:

$match → WHERE

$project → SELECT

$group → GROUP BY

$lookup → JOIN

$sort → ORDER BY

2️⃣ Your YouTube Example (Collections)
Users Collection
_id	username	fullName	email
1	alice	Alice Gupta	alice@gmail.com

2	bob	Bob Verma	bob@gmail.com

3	charlie	Charlie Roy	charlie@gmail.com
Subscriptions Collection
_id	subscriber	channel
101	2	1
102	3	1
103	1	2

subscriber = the user who subscribes

channel = the user being followed

3️⃣ Goal

When a viewer visits a channel:

Show channel info (username, fullName, avatar…)

Count subscribers

Count channels subscribed to

Check is the current user subscribed?

4️⃣ Aggregation Pipeline Steps
Stage 1 – $match

Filter the user by username

SQL analogy: WHERE username = 'alice'

Stage 2 – $lookup (Subscribers)

Join subscriptions where channel = user._id

Result: array of subscription docs pointing to this channel

Count = total subscribers

Stage 3 – $lookup (SubscribedTo)

Join subscriptions where subscriber = user._id

Result: array of subscription docs showing channels this user follows

Count = total channels subscribed to

Stage 4 – $addFields

subscribersCount = $size("$subscribers")

channelsSubscribedToCount = $size("$subscribedTo")

isSubscribed = $in([loggedInUserId, "$subscribers.subscriber"]) → true/false

Stage 5 – $project

Keep only needed fields:

{ fullName, username, subscribersCount, channelsSubscribedToCount, isSubscribed, avatar, coverImage, email }

5️⃣ Output Example
{
  "fullName": "Alice Gupta",
  "username": "alice",
  "subscribersCount": 2,
  "channelsSubscribedToCount": 1,
  "isSubscribed": true
}

6️⃣ SQL Comparison
SELECT u.fullName, u.username,
       COUNT(DISTINCT s1.subscriber) AS subscribersCount,
       COUNT(DISTINCT s2.channel) AS channelsSubscribedToCount,
       CASE WHEN 2 IN (SELECT subscriber FROM subscriptions WHERE channel = u.user_id) THEN true ELSE false END AS isSubscribed
FROM users u
LEFT JOIN subscriptions s1 ON s1.channel = u.user_id
LEFT JOIN subscriptions s2 ON s2.subscriber = u.user_id
WHERE u.username = 'alice'
GROUP BY u.user_id;


MongoDB does this in 5 pipeline stages, SQL uses multiple joins and a subquery.

7️⃣ Key Tips

$lookup → MongoDB’s JOIN; returns array of matching docs

$addFields → calculate counts or flags

$project → select only necessary fields

$size → count number of items in an array

$in → check if value exists in an array

Avoid pulling huge arrays → consider $lookup with pipeline + $count or $limit:1 for performance

8️⃣ Analogy to Remember

Viewer clicks a channel → $match

Peek into followers box → $lookup subscribers

Peek into following box → $lookup subscribedTo

Count boxes and check if you are a subscriber → $addFields

Show only clean info → $project
*/


/*<--------------AddFields----->
/*🧩 $addFields — Quick Notes
📘 Purpose

Adds new fields or updates existing ones in each document.

Works like SELECT ... AS in SQL.

⚙️ Syntax
{ $addFields: { newField: <expression> } }

💡 Example
{ $addFields: { total: { $sum: ["$price", "$tax"] } } }


Adds a new field total = price + tax.

🎥 In Your WatchHistory Pipeline
{ $addFields: { owner: { $first: "$owner" } } }


Why?

$lookup gives an array (e.g. [ {ownerObj} ])

$first takes the first element from that array

So owner becomes a single object instead of an array

🧠 Before vs After
Stage	owner field
After $lookup	[ { fullName: "Bob" } ]
After $addFields	{ fullName: "Bob" }
✅ Benefits

Simplifies array results

Cleans data for frontend (no [0] needed)

Commonly used after $lookup*/