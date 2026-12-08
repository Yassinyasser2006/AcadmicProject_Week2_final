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
  role: {
    type: String,
    enum: ["Student", "Advisor", "Instructor"],
    default: "Student",
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Review", reviewSchema, "reviews");