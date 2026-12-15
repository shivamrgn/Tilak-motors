const mongoose = require('mongoose');

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/tilakmotors';

/**
 * Connect to MongoDB with retry logic and graceful shutdown hooks.
 */
async function connectDB(uri = process.env.MONGO_URI || DEFAULT_URI, retries = 3) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await mongoose.connect(uri);
      return mongoose.connection;
    } catch (err) {
      if (attempt === retries) throw err;
      const delayMs = attempt * 1500;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return mongoose.connection;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

function registerGracefulShutdown() {
  const shutdown = async (signal) => {
    console.log(`Received ${signal}, closing MongoDB connection...`);
    await disconnectDB();
    process.exit(0);
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

module.exports = {
  connectDB,
  disconnectDB,
  registerGracefulShutdown,
};
