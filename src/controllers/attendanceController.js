import Attendance from '../models/Attendance.js';

const getClientIp = (req) => {
  const xf = req.headers['x-forwarded-for'];
  if (typeof xf === 'string') return xf.split(',')[0].trim();
  if (Array.isArray(xf) && xf.length) return xf[0];
  return req.ip || req.connection?.remoteAddress || undefined;
};

const todayUtc = () => {
  const d = new Date();
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export const checkIn = async (req, res) => {
  try {
    const { lat, lng, address } = req.body || {};
    if (lat == null || lng == null) {
      return res.status(400).json({ message: 'Location (lat,lng) is required' });
    }
    const date = todayUtc();
    const ip = getClientIp(req);
    const doc = (await Attendance.findOne({ user: req.userId, date })) || new Attendance({ user: req.userId, date, sessions: [] });
    // If there's an open session (no outAt), block another check-in
    const lastSession = doc.sessions?.length ? doc.sessions[doc.sessions.length - 1] : null;
    if (lastSession && !lastSession.outAt) {
      return res.status(409).json({ message: 'Already checked in (open session exists)' });
    }
    // Create a new session
    doc.sessions = doc.sessions || [];
    doc.sessions.push({
      inAt: new Date(),
      inIp: ip,
      inLocation: { lat, lng, name: address },
      inAddress: address
    });
    await doc.save();
    return res.status(200).json({ message: 'Checked in', attendance: doc });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const checkOut = async (req, res) => {
  try {
    const { lat, lng, address } = req.body || {};
    if (lat == null || lng == null) {
      return res.status(400).json({ message: 'Location (lat,lng) is required' });
    }
    const date = todayUtc();
    const ip = getClientIp(req);
    const doc = await Attendance.findOne({ user: req.userId, date });
    if (!doc) {
      return res.status(400).json({ message: 'No check-in found for today' });
    }
    const lastSession = doc.sessions?.length ? doc.sessions[doc.sessions.length - 1] : null;
    if (!lastSession || lastSession.outAt) {
      return res.status(400).json({ message: 'No open session to check-out' });
    }
    lastSession.outAt = new Date();
    lastSession.outIp = ip;
    lastSession.outLocation = { lat, lng, name: address };
    lastSession.outAddress = address;
    await doc.save();
    return res.status(200).json({ message: 'Checked out', attendance: doc });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const activity = async (req, res) => {
  try {
    const { lat, lng, address } = req.body || {};
    const date = todayUtc();
    const ip = getClientIp(req);
    const doc = await Attendance.findOneAndUpdate(
      { user: req.userId, date },
      {
        $setOnInsert: { user: req.userId, date },
        $push: { activities: { at: new Date(), ip, location: { lat, lng, name: address }, address } }
      },
      { new: true, upsert: true }
    );
    return res.json({ message: 'Activity recorded', attendance: doc });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const listByMonth = async (req, res) => {
  try {
    const year = Number(req.query.year);
    const month = Number(req.query.month); // 1-12
    if (!year || !month) {
      return res.status(400).json({ message: 'year and month are required' });
    }
    const mm = String(month).padStart(2, '0');
    const prefix = `${year}-${mm}-`;
    const items = await Attendance.find({ user: req.userId, date: { $regex: `^${prefix}` } }).sort({ date: 1 });
    const data = items.map((a) => {
      let totalMs = 0;
      const sessions = a.sessions || [];
      for (const s of sessions) {
        if (s.inAt && s.outAt) totalMs += Math.max(0, s.outAt.getTime() - s.inAt.getTime());
      }
      const firstIn = sessions.length ? sessions[0].inAt : null;
      const lastOut = sessions.length ? sessions[sessions.length - 1].outAt : null;
      const totalHours = totalMs > 0 ? Math.round((totalMs / (1000 * 60 * 60)) * 100) / 100 : null;
      const hasOpenSession = sessions.some((s) => s.inAt && !s.outAt);
      return {
        _id: a._id,
        user: a.user,
        date: a.date,
        checkInAt: firstIn,
        checkOutAt: lastOut,
        totalHours,
        hasOpenSession,
        sessions: sessions.map((s) => ({
          inAt: s.inAt,
          outAt: s.outAt,
          inLocation: s.inLocation,
          outLocation: s.outLocation
        }))
      };
    });
    return res.json({ data });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const todayStatus = async (req, res) => {
  try {
    const date = todayUtc();
    const doc = await Attendance.findOne({ user: req.userId, date });
    const sessions = doc?.sessions || [];
    const hasOpenSession = sessions.some((s) => s.inAt && !s.outAt);
    return res.json({
      date,
      hasOpenSession,
      sessions: sessions.map((s) => ({ inAt: s.inAt, outAt: s.outAt }))
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const listDay = async (req, res) => {
  try {
    const date = req.query.date || todayUtc();
    const doc = await Attendance.findOne({ user: req.userId, date });
    if (!doc) return res.json({ sessions: [], activities: [] });
    return res.json({
      date: doc.date,
      sessions: (doc.sessions || []).map((s) => ({
        inAt: s.inAt,
        outAt: s.outAt,
        inLocation: s.inLocation,
        outLocation: s.outLocation,
        inAddress: s.inAddress,
        outAddress: s.outAddress
      })),
      activities: (doc.activities || []).map((a) => ({ at: a.at, ip: a.ip, location: a.location, address: a.address }))
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const adminMonthForUser = async (req, res) => {
  try {
    const year = Number(req.query.year);
    const month = Number(req.query.month);
    const userId = req.params.userId;
    if (!year || !month || !userId) return res.status(400).json({ message: 'year, month, userId required' });
    const mm = String(month).padStart(2, '0');
    const prefix = `${year}-${mm}-`;
    const items = await Attendance.find({ user: userId, date: { $regex: `^${prefix}` } }).sort({ date: 1 });
    const data = items.map((a) => {
      let totalMs = 0;
      const sessions = a.sessions || [];
      for (const s of sessions) {
        if (s.inAt && s.outAt) totalMs += Math.max(0, s.outAt.getTime() - s.inAt.getTime());
      }
      const totalHours = totalMs > 0 ? Math.round((totalMs / (1000 * 60 * 60)) * 100) / 100 : null;
      return {
        date: a.date,
        sessions: sessions.map((s) => ({ inAt: s.inAt, outAt: s.outAt, inLocation: s.inLocation, outLocation: s.outLocation })),
        totalHours
      };
    });
    return res.json({ data });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};


