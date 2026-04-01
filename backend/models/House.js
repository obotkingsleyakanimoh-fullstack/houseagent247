import mongoose from "mongoose";

const houseSchema = new mongoose.Schema({
  title: String,
  price: Number,

  state: String,
  lga: String,
  lcda: String,

  address: String,

  lat: Number,
  lon: Number,

  agentName: String,
  agentPhone: String,

  images: [String],

  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("House", houseSchema);