import mongoose,{Schema} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const commentSchema=new Schema(
    {
        content:{
            type:String,
            required:true
        },
        video:{
            type:Schema.Types.ObjectId,
            ref:"Video"
        },
        owner:{
            type:Schema.Types.ObjectId,
            ref:"User"
        }
    },
    {timestanmps:true}
)

commentSchema.plugin(mongooseAggregatePaginate)
export const Comment=mongoose.model("Comment",commentSchema)



/*

{
  "_id": "6706d2f1b4a98e45f2c01aa7",
  "content": "This video is awesome!",
  "video": "6512abc123",   // reference to Video
  "owner": "60ff99xy88",   // reference to User
  "createdAt": "2025-10-10T11:32:00Z",
  "updatedAt": "2025-10-10T11:32:00Z",
  "__v": 0
}
*/