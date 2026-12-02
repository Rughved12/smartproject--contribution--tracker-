import mongoose from 'mongoose';

const AVATAR_COLORS = [
  '#4f46e5',
  '#0d9488',
  '#db2777',
  '#d97706',
  '#2563eb',
  '#7c3aed',
  '#059669',
];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['student', 'faculty'],
      default: 'student',
    },
    department: {
      type: String,
      trim: true,
      default: '',
    },
    rollNumber: {
      type: String,
      trim: true,
      default: '',
    },
    avatarColor: {
      type: String,
      default: () => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    department: this.department,
    rollNumber: this.rollNumber,
    avatarColor: this.avatarColor,
    createdAt: this.createdAt,
  };
};

export default mongoose.model('User', userSchema);
