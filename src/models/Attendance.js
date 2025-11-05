import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    lat: { type: Number },
    lng: { type: Number },
    name: { type: String } // human-readable address/name
  },
  { _id: false }
);

const activitySchema = new mongoose.Schema(
  {
    at: { type: Date, default: Date.now },
    ip: { type: String },
    location: locationSchema,
    address: { type: String }
  },
  { _id: false }
);

const attendanceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD (UTC)
    // multi-session support
    sessions: [
      new mongoose.Schema(
        {
          inAt: { type: Date },
          inIp: { type: String },
          inLocation: locationSchema,
          inAddress: { type: String },
          outAt: { type: Date },
          outIp: { type: String },
          outLocation: locationSchema,
          outAddress: { type: String }
        },
        { _id: false }
      )
    ],
    activities: [activitySchema]
  },
  { timestamps: true }
);

attendanceSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);


