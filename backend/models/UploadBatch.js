import mongoose from 'mongoose';

const uploadBatchSchema = new mongoose.Schema({
  batchId:   { type: String, required: true, index: true },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  userName:  { type: String, default: 'Guest' },
  userEmail: { type: String, default: 'guest@local' },
  name:      { type: String, required: true },
  files:     { type: Number, default: 1 },
  pages:     { type: Number, default: 0 },
  docType:   { type: String, default: 'GST Invoice' },
  opening:   { type: Number, default: null },
  rows:      { type: Array, default: [] },
  warnings:  { type: [String], default: [] },
  rowCount:  { type: Number, default: 0 },
  status:    { type: String, default: 'Completed' },
}, { timestamps: true });

export default mongoose.model('UploadBatch', uploadBatchSchema);
