import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  username:      { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  email:         { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:      { type: String, required: true, minlength: 6 },
  role:          { type: String, enum: ['user', 'admin'], default: 'user' },
  credits:       { type: Number, default: 10 },
  plan:          { type: String, default: 'free' },
  pagesUploaded: { type: Number, default: 0 },
  lastActiveAt:  { type: Date, default: Date.now },
}, { timestamps: true });

// Hash password before saving (Mongoose 9 async middleware — no next callback)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare plain password with hash
userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.model('User', userSchema);
