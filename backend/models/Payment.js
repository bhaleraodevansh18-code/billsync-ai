import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  invoiceId:         { type: String, required: true, unique: true },
  userId:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  userName:          { type: String, required: true },
  userEmail:         { type: String, required: true, lowercase: true, trim: true },
  planId:            { type: String, default: 'credit-pack' },
  creditsToAdd:      { type: Number, default: 0 },
  externalPaymentId: { type: String, default: null },
  utr:               { type: String, default: null },
  desc:              { type: String, required: true },
  method:            { type: String, default: 'UPI (YouPI-PG)' },
  amount:            { type: Number, required: true },
  status:            { type: String, enum: ['Paid', 'Pending', 'Failed'], default: 'Paid' },
  date:              { type: String, required: true },
}, { timestamps: true });

export default mongoose.model('Payment', paymentSchema);
