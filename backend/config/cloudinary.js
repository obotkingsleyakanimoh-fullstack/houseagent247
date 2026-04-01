import { v2 as cloudinary } from "cloudinary";

// 🔥 FORCE CONFIG (NO AUTO MAGIC)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_URL.split("@")[1],
  api_key: process.env.CLOUDINARY_URL.split("://")[1].split(":")[0],
  api_secret: process.env.CLOUDINARY_URL.split(":")[2].split("@")[0],
});

console.log("CLOUDINARY CHECK:", {
  name: cloudinary.config().cloud_name,
  key: cloudinary.config().api_key,
  secret: cloudinary.config().api_secret ? "OK" : "MISSING",
});

export default cloudinary;