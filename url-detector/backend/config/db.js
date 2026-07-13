const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB using the URI in the environment.
 * The process exits if the connection cannot be established, since the
 * API is not usable without a database.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[MongoDB] Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error(`[MongoDB] Connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
