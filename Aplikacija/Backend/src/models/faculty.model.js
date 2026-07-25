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

// Kaskadno brisanje user-a

facultySchema.pre('deleteOne', { document: true, query: false }, async function() {
  const User = mongoose.model("User");
  const users = await User.find({ facultyID: this._id });
  for (const user of users) {
    await user.deleteOne();
  }
});

export const Faculty = mongoose.model("Faculty", facultySchema);
