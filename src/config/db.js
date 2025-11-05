import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb+srv://gauravdevock:P4kWCiaFqGbaVi70@cluster0.6protst.mongodb.net/';
  const dbName = process.env.MONGO_DB_NAME || 'app_test_1';
  try {
    await mongoose.connect(uri, {
      dbName,
      autoIndex: true
    });
    // eslint-disable-next-line no-console
    console.log('MongoDB connected');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};

export default connectDB;


