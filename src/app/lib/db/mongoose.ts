import mongoose from 'mongoose';

// Declare global type for caching
declare global {
  var mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

// Initialize cache
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Establishes MongoDB connection with connection pooling
 * Uses singleton pattern to prevent multiple connections
 */
export async function connectDB() {
  // Return existing connection if available
  if (cached.conn) {
    console.log('📦 Using cached MongoDB connection');
    return cached.conn;
  }

  // Validate environment variables
  if (await !process.env.MONGODB_URI) {
    throw new Error('Please define MONGODB_URI in .env.local');
  }

  if (await !process.env.DATABASE_NAME) {
    throw new Error('Please define DATABASE_NAME in .env.local');
  }

  // Create new connection if promise doesn't exist
  if (!cached.promise) {
    const opts = {
      dbName: process.env.DATABASE_NAME,
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    console.log('🔌 Connecting to MongoDB...');
    cached.promise = mongoose.connect(process.env.MONGODB_URI, opts)
      .then((mongoose) => {
        console.log('✅ MongoDB connected successfully');
        console.log(`📊 Database: ${mongoose.connection.db.databaseName}`);
        console.log(`🌐 Host: ${mongoose.connection.host}`);
        console.log(`📡 Port: ${mongoose.connection.port}`);
        console.log(`👥 Connections: ${mongoose.connection.readyState === 1 ? 'ACTIVE' : 'INACTIVE'}`);
        return mongoose;
      })
      .catch((error) => {
        console.error('❌ MongoDB connection error:', error);
        throw error;
      });
  }

  // Wait for connection and cache it
  cached.conn = await cached.promise;
  return cached.conn;
}

/**
 * Disconnects from MongoDB (useful for testing)
 */
export async function disconnectDB() {
  if (cached.conn) {
    await cached.conn.disconnect();
    cached.conn = null;
    cached.promise = null;
    console.log('🔌 MongoDB disconnected');
  }
}

/**
 * Gets current connection state
 */
export function getConnectionState() {
  return {
    isConnected: cached.conn !== null,
    readyState: mongoose.connection.readyState,
    // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    stateString: ['disconnected', 'connected', 'connecting', 'disconnecting'][
      mongoose.connection.readyState
    ] || 'unknown',
  };
}

