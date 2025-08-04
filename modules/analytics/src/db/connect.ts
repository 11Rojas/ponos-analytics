import mongoose from "mongoose";

// Utils
import { getEnviroments } from "@/shared/utils/getEnviroments";

/**
 * MongoDB connection options for optimal performance and reliability
 */
const mongooseOptions = {
  maxPoolSize: 100, // Increase pool size for better concurrent connections
  minPoolSize: 5, // Maintain minimum connections for faster response
  socketTimeoutMS: 45000, // Socket timeout
  connectTimeoutMS: 10000, // Connection timeout
  serverSelectionTimeoutMS: 5000, // Server selection timeout
  heartbeatFrequencyMS: 10000, // Heartbeat frequency
  retryWrites: true, // Enable retry writes
  writeConcern: { w: "majority" as const }, // Ensure write durability
  readPreference: "primaryPreferred" as const, // Read from primary if available
};

/**
 * Establishes connection to MongoDB
 *
 * @returns Promise<typeof mongoose>
 * @throws Error if connection fails
 */
export const connectDB = async (): Promise<typeof mongoose> => {
  try {
    // Get MongoDB URI from environment variables
    const mongoUri = getEnviroments("MONGO_URI");

    if (!mongoUri) {
      throw new Error("MongoDB URI is not defined in environment variables");
    }

    // Enable debug mode in development
    if (getEnviroments("NODE_ENV") === "development") {
      mongoose.set("debug", true);
    }

    // Configure mongoose
    mongoose.set("strictQuery", true);

    // Connect to MongoDB
    const connection = await mongoose.connect(mongoUri, mongooseOptions);

    console.log("📦 Connected to MongoDB successfully");

    // Handle connection events
    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("MongoDB disconnected. Attempting to reconnect...");
    });

    process.on("SIGINT", async () => {
      await mongoose.connection.close();
      console.log("MongoDB connection closed through app termination");
      process.exit(0);
    });

    return connection;
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    process.exit(1);
  }
};
