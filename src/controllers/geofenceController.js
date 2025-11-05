import Office from '../models/Office.js';
import GeofenceEvent from '../models/GeofenceEvent.js';
import User from '../models/User.js';

export const getOffice = async (req, res) => {
  try {
    const office = await Office.findOne({ isActive: true });
    if (!office) {
      return res.json({ office: null });
    }
    return res.json({ office: { id: office._id, name: office.name, lat: office.lat, lng: office.lng, radius: office.radius } });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const setOffice = async (req, res) => {
  try {
    const { name, lat, lng, radius } = req.body;
    if (!name || lat == null || lng == null || radius == null) {
      return res.status(400).json({ message: 'name, lat, lng, radius are required' });
    }
    // Deactivate all existing offices
    await Office.updateMany({}, { isActive: false });
    // Create new active office
    const office = await Office.create({ name, lat, lng, radius, isActive: true });
    return res.json({ office: { id: office._id, name: office.name, lat: office.lat, lng: office.lng, radius: office.radius } });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const recordEvent = async (req, res) => {
  try {
    const { eventType, lat, lng, address, officeId, timestamp } = req.body;
    if (!eventType || !['ENTER', 'EXIT'].includes(eventType)) {
      return res.status(400).json({ message: 'eventType must be ENTER or EXIT' });
    }
    if (lat == null || lng == null) {
      return res.status(400).json({ message: 'lat, lng are required' });
    }
    const event = await GeofenceEvent.create({
      user: req.userId,
      office: officeId,
      eventType,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      location: { lat, lng, name: address },
      synced: true
    });
    return res.json({ message: 'Event recorded', event });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const syncEvents = async (req, res) => {
  try {
    const events = req.body.events || [];
    if (!Array.isArray(events)) {
      return res.status(400).json({ message: 'events must be an array' });
    }
    const saved = [];
    for (const ev of events) {
      const { eventType, lat, lng, address, officeId, timestamp } = ev;
      if (!eventType || !['ENTER', 'EXIT'].includes(eventType) || lat == null || lng == null) continue;
      const doc = await GeofenceEvent.create({
        user: req.userId,
        office: officeId,
        eventType,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
        location: { lat, lng, name: address },
        synced: true
      });
      saved.push(doc);
    }
    return res.json({ message: `Synced ${saved.length} events`, count: saved.length });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

export const listEvents = async (req, res) => {
  try {
    const start = req.query.start ? new Date(req.query.start) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const end = req.query.end ? new Date(req.query.end) : new Date();
    const events = await GeofenceEvent.find({
      user: req.userId,
      timestamp: { $gte: start, $lte: end }
    }).sort({ timestamp: -1 }).limit(100);
    return res.json({ events });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

