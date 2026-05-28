import mongoose, {Schema} from 'mongoose';
import { User } from './user.model.js';
import { Comment } from './comment.model.js';

const postSchema = new mongoose.Schema(
{
  title: {
    type: String,
    required: true,
    trim : true
  },
  description: {
    type: String,
    required: true,
    trim : true
  },
  imageUrl: {
    type: String,
    trim : true
  }, // Ovo ce uradimo kasnije kad naucimo kako se radi
  itemFound: {
    type: Boolean,
    default: false
  }, // Kada se nadje item ovo ce user cekira na true i onda na osnovu toga ce obojimo tamo post fazon u zeleno i zakljucamo komentari
  userID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
},
{ timestamps: true }
);

export const Post = mongoose.model("Post", postSchema);