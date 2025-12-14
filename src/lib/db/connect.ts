import mongoose from 'mongoose';
import { env } from '@/config';

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections from growing exponentially
 * during API Route usage.
 */
interface MongooseCache {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
}

declare global {
    var mongoose: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
    global.mongoose = cached;
}

/**
 * Connect to MongoDB database
 * Uses connection pooling and caching for optimal performance
 */
export async function connectDB() {
    if (cached.conn) {
        console.log('✅ Using cached MongoDB connection');
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
        };

        console.log('🔄 Connecting to MongoDB...');
        cached.promise = mongoose.connect(env.MONGODB_URI, opts).then((mongoose) => {
            console.log('✅ MongoDB connected successfully');
            return mongoose;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null;
        console.error('❌ MongoDB connection error:', e);
        throw e;
    }

    return cached.conn;
}

/**
 * Disconnect from MongoDB
 * Useful for cleanup in tests or serverless functions
 */
export async function disconnectDB() {
    if (!cached.conn) {
        return;
    }

    await mongoose.disconnect();
    cached.conn = null;
    cached.promise = null;
    console.log('✅ MongoDB disconnected');
}

/**
 * Check if MongoDB is connected
 */
export function isConnected(): boolean {
    return cached.conn !== null && mongoose.connection.readyState === 1;
}
