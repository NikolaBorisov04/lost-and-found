import mongoose, {Schema} from 'mongoose';
import { User } from './user.model.js';
import { Comment } from './comment.model.js';
import { deleteFromCloudinary } from '../middleware/upload.middleware.js';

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
    trim: true
  },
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

// Kaskadno brisanje komentara i slike sa Cloudinary-a

postSchema.pre('deleteOne', { document: true, query: false }, async function() {
  const Comment = mongoose.model("Comment");

  // Obrisi sve komentare posta
  await Comment.deleteMany({ postID: this._id });

  // Obrisi sliku sa Cloudinary-a ako postoji
  if (this.imageUrl) {
    try {
      const parts = this.imageUrl.split('/upload/');
      if (parts.length >= 2) {
        const pathAndFilename = parts[1];
        const pathWithoutVersion = pathAndFilename.replace(/^v\d+\//, '');
        const publicId = pathWithoutVersion.substring(0, pathWithoutVersion.lastIndexOf('.')) || pathWithoutVersion;
        await deleteFromCloudinary(publicId);
      }
    } catch (error) {
      console.error('Greška pri brisanju slike posta sa Cloudinary:', error);
    }
  }
});

export const Post = mongoose.model("Post", postSchema);
