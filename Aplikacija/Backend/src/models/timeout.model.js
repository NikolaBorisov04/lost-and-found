import mongoose, {Schema} from 'mongoose';
import { User } from './user.model.js';
import { Faculty } from './faculty.model.js';
import validator from 'validator';

const timeoutSchema = new mongoose.Schema(
{
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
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
  span: {
    type: Number,
    default: 0
  },
  banned: {
    type: Boolean,
    default: false
  },
  reason: {
    type: String,
    trim: true
  }
},
{ timestamps: true }
);

timeoutSchema.pre('save', async function() {
  if (!this.isModified('email')) return;

  const domain = this.email.split('@')[1].toLowerCase();
  
  try {
    const foundFaculty = await Faculty.findOne({ allowedDomains: domain });

    if (!foundFaculty) {
      throw new Error(`Email domen @${domain} nije podržan na ovom portalu.`);
    }

    const foundUser = await User.findOne({ email: this.email });

    if (!foundUser) {
        throw new Error(`Korisnik ${email} nije pronadjen.`);
    }

    this.user = foundUser._id;
  }
  catch (error) {
    throw error;
  }
});

export const Timeout = mongoose.model("Timeout", timeoutSchema);