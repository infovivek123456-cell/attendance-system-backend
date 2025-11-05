import mongoose from 'mongoose';

const officeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    radius: { type: Number, required: true, default: 100 }, // meters
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

officeSchema.index({ isActive: 1 });

export default mongoose.model('Office', officeSchema);

