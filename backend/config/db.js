import mongoose from 'mongoose';

/**
 * Establishes connection to the MongoDB Database using configuration parameters.
 */
export const connectDB = async () => {
  try {
    const connUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dish-db';
    
    console.log(`Connecting to MongoDB at: ${connUri.replace(/:([^@]+)@/, ':****@')}`); // Hide passwords if any in console log
    
    const conn = await mongoose.connect(connUri, {
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit process with failure
  }
};
