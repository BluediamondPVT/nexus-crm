import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "@/models/User";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// Yeh function apne aap admin banayega agar wo exist nahi karta
async function seedAdminUser() {
  try {
    const adminExists = await User.findOne({ email: "admin@nexus.com" });
    
    if (!adminExists) {
      console.log("🌱 Admin user not found. Seeding database...");
      const hashedPassword = await bcrypt.hash("admin123", 10);
      
      await User.create({
        name: "Super Admin",
        email: "admin@nexus.com",
        password: hashedPassword,
      });
      console.log("✅ Default Admin created: admin@nexus.com / admin123");
    } else {
      console.log("⚡ Database ready: Admin user already exists.");
    }
  } catch (error) {
    console.error("❌ Seeding Error:", error);
  }
}

export async function connectToDatabase() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI).then(async (mongoose) => {
      console.log("✅ MongoDB Connected Successfully!");
      
      // Connection bante hi seed function call kar diya
      await seedAdminUser(); 
      
      return mongoose;
    });
  }
  
  cached.conn = await cached.promise;
  return cached.conn;
}