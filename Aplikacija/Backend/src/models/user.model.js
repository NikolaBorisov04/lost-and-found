import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import validator from 'validator';
import jwt from 'jsonwebtoken';
import { Faculty } from './faculty.model.js';
import { JWT_SECRET, JWT_REFRESH_SECRET, JWT_EXPIRY, JWT_REFRESH_EXPIRY } from '../config/constants.js';
import { deleteFromCloudinary } from '../middleware/upload.middleware.js';

const userSchema = new mongoose.Schema(
{
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
    maxlength: 30,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    minlength: 1,
    validate: {
      validator: validator.isEmail,
      message: 'Email nije validan.'
    }
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    maxlength: 128,
    select: false
  },
  rank: {
    type: String,
    enum: ['user', 'moderator', 'admin'],
    default: 'user'
  },
  profilePicture: {
    type: String,
    default: 'https://res.cloudinary.com/dduuftifj/image/upload/v1781659053/default-profile_xb2wwu.png'
  },
  facultyID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty'
  },
  refreshToken: {
    type: [String],
    select: false,
    default: []
  },
  isBanned: {
    type: Boolean,
    default: false
  },
  timeoutExpires: {
    type: Date,
    default: null
  },
  timeoutReason: {
    type: String,
    default: null
  }
},
{ timestamps: true }
);

// Middlewear

// Mongoose se promenio vise se ne prosledjuje next kao parametar
// https://mongoosejs.com/docs/middleware.html#pre

// Validacija email domena i povezivanje sa fakultetom

userSchema.pre('save', async function() {
  if (!this.isModified('email')) return;

  const domain = this.email.split('@')[1].toLowerCase();
  
  try {
    const foundFaculty = await Faculty.findOne({ allowedDomains: domain });

    if (!foundFaculty) {
      throw new Error(`Email domen @${domain} nije podržan na ovom portalu.`);
    }

    this.facultyID = foundFaculty._id;
  } catch (error) {
    throw error;
  }
});

// Heisranje sifri

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;

  try {
    this.password = await bcrypt.hash(this.password, 10);
  } catch (error) {
    throw error;
  }
});

userSchema.methods.comparePassword = function(password) {
  return bcrypt.compare(password, this.password);
};

// Generisanje tokena

userSchema.methods.generateAccessToken = function() {
  return jwt.sign(
    { _id: this._id, email: this.email, username: this.username, rank: this.rank },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
};

userSchema.methods.generateRefreshToken = function() {
  return jwt.sign(
    { _id: this._id },
    JWT_REFRESH_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRY }
  );
};

// Kaskadno brisanje post-ova i komentara

userSchema.pre('deleteOne', { document: true, query: false }, async function() {
  const Post = mongoose.model("Post");
  const Comment = mongoose.model("Comment");

  // Obrisi profilnu sliku sa Cloudinary-a ako nije podrazumevana
  if (this.profilePicture && !this.profilePicture.includes('default-profile')) {
    try {
      const parts = this.profilePicture.split('/upload/');
      if (parts.length >= 2) {
        const pathAndFilename = parts[1];
        const pathWithoutVersion = pathAndFilename.replace(/^v\d+\//, '');
        const publicId = pathWithoutVersion.substring(0, pathWithoutVersion.lastIndexOf('.')) || pathWithoutVersion;
        await deleteFromCloudinary(publicId);
      }
    } catch (error) {
      console.error('Greška pri brisanju profilne slike sa Cloudinary:', error);
    }
  }

  const posts = await Post.find({ userID: this._id });
  for (const post of posts) {
    await post.deleteOne();
  }

  const comments = await Comment.find({ userID: this._id });
  for (const comment of comments) {
    await comment.deleteOne();
  }
});

export const User = mongoose.model("User", userSchema);
