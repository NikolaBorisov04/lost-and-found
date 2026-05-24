import mongoose, {Schema} from 'mongoose';

const timeoutSchema = new mongoose.Schema(
{
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: User,
    required: true,
    unique: true,
  },
  timeout: {
    type: Date,
    default: 0
  },
  banned: {
    type: Boolean,
    default: false
  }
},
{ timestamps: true }
);

export const Timeout = mongoose.model("Timeout", timeoutSchema);