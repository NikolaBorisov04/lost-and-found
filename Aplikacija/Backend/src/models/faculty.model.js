import mongoose, {Schema} from 'mongoose';

const facultySchema = new mongoose.Schema(
{
  name: {
    type: String,
    required: true,
    unique: true,
    trim : true
  },
  city: {
    type: String,
    required: true,
    trim : true
  },
  address: {
    type: String,
    required: true,
    unique: true,
    trim : true
  },
  allowedDomains: [
            {
                type: String,
                required: true,
                lowercase: true,
                trim: true
            }
        ]
});

export const Faculty = mongoose.model("Faculty", facultySchema);