import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import validator from 'validator';
import { Faculty } from './faculty.model.js';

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
  // Ovo jos nisam smislio kako da izvedem
  profilePicture: {
    type: String,
    default: 'https://example.com/default-profile.png'
  },
  loggedIn: {
    type: Boolean,
    default: false
  },
  facultyID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty'
  }
},
{ timestamps: true }
);

// Middlewear

// Validacija email domena i povezivanje sa fakultetom

userSchema.pre('save', async function(next) {
  if (!this.isModified('email')) return next();

  const domain = this.email.split('@')[1].toLowerCase();
  
  try {
    const foundFaculty = await Faculty.findOne({ allowedDomains: domain });

    if (!foundFaculty) {
      throw new Error(`Email domen @${domain} nije podržan na ovom portalu.`);
    }

    this.facultyID = foundFaculty._id;
    next();
  } catch (error) {
    next(error);
  }
});

// Heisranje sifri

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparePassword = function(password) {
  return bcrypt.compare(password, this.password);
};

export const User = mongoose.model("User", userSchema);
