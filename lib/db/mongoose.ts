import mongoose from "mongoose";
import type { Db, MongoClient } from "mongodb";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as unknown as {
  __spnMongooseCache?: MongooseCache;
};

const cache: MongooseCache =
  globalForMongoose.__spnMongooseCache ??
  (globalForMongoose.__spnMongooseCache = { conn: null, promise: null });

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not defined.");
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
      })
      .then((instance) => {
        cache.conn = instance;
        return instance;
      })
      .catch((error) => {
        cache.promise = null;
        throw error;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}

export async function getMongoClient(): Promise<MongoClient> {
  const conn = await connectToDatabase();
  return conn.connection.getClient() as unknown as MongoClient;
}

export async function getMongoDb(): Promise<{ client: MongoClient; db: Db }> {
  const client = await getMongoClient();
  return { client, db: client.db() };
}

export async function disconnectFromDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  cache.conn = null;
  cache.promise = null;
}
