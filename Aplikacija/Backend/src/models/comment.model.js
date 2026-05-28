import mongoose, {Schema} from 'mongoose';
import { User } from './user.model.js';
import { Post } from './post.model.js';

const commentSchema = new mongoose.Schema(
{
    content: { 
        type: String,
        required: true,
        trim : true
    },
    userID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    postID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        required: true
    }
},
{ timestamps: true }
);

export const Comment = mongoose.model("Comment", commentSchema);