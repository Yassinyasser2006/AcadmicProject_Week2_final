import mongoose from "mongoose";

const adviserReviewSchema = new mongoose.Schema({
  reviewType: {
    type: String,
    enum: ["adviser", "course"],
  },
  studentName: {
    type: String,
    required: true,
    trim: true,
  },
  universityId: {
    type: String,
    trim: true,
  },
  courseCode: {
    type: String,
    trim: true,
    uppercase: true,
  },
  courseName: {
    type: String,
    trim: true,
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
  },
  courseReview: {
    type: String,
    default: "",
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  adviserName: {
    type: String,
    trim: true,
  },
  subject: {
    type: String,
    trim: true,
  },
  review: {
    type: String,
    trim: true,
  },
}, { versionKey: false });

adviserReviewSchema.index(
  { universityId: 1, courseCode: 1 },
  {
    unique: true,
    partialFilterExpression: { courseCode: { $exists: true } },
  },
);

export default mongoose.model(
  "AdviserReview",
  adviserReviewSchema,
  "course-reviews",
);