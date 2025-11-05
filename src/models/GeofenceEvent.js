import mongoose from 'mongoose';

const geofenceEventSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    office: { type: mongoose.Schema.Types.ObjectId, ref: 'Office' },
    eventType: { type: String, enum: ['ENTER', 'EXIT'], required: true },
    timestamp: { type: Date, default: Date.now },
    location: {
      lat: { type: Number },
      lng: { type: Number },
      name: { type: String }
    },
    synced: { type: Boolean, default: false }
  },
  { timestamps: true }
);

geofenceEventSchema.index({ user: 1, synced: 1 });
geofenceEventSchema.index({ timestamp: 1 });

export default mongoose.model('GeofenceEvent', geofenceEventSchema);

