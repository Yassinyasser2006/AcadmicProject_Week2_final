import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
  },
  universityId: {
    type: String,
    required: true,
    trim: true,
  },
  review: {
    type: String,
    required: true,
    trim: true,
  },
  assignedAdvisor: {
    type: String,
    default: "Not assigned",
  },
  date: {
    type: Date,
    default: Date.now,
  },
}, { versionKey: false });

export default mongoose.model("Review", reviewSchema, "adviser-reviews");