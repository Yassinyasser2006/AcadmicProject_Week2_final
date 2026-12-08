import mongoose from "mongoose";
import { evaluateRisk } from "./riskRules.js";

export const DEFAULT_ATTENDANCE = "100%";
export const DEFAULT_GRADE = "A+";
export const DEFAULT_PLAN = "No advising plan yet";

function calculateCourseStatus(course) {
  course.status = evaluateRisk(course).atRisk ? "Warning" : "On Track";
}

// One record per course a user is registered in.
// A new record starts at the lowest standing (0% attendance, lowest grade).
const courseRecordSchema = new mongoose.Schema(
  {
    course: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, default: "", trim: true },
    attendance: { type: String, default: DEFAULT_ATTENDANCE },
    grade: { type: String, default: DEFAULT_GRADE },
    status: { type: String, default: "Warning" },
    plan: { type: String, default: DEFAULT_PLAN },
  },
  { _id: false },
);

// An at-risk course an advisor has collected into their advising review plan.
const reviewPlanItemSchema = new mongoose.Schema(
  {
    student: { type: String, required: true },
    studentName: { type: String, default: "" },
    studentUniversityId: { type: String, default: "" },
    course: { type: String, required: true },
    courseName: { type: String, default: "" },
    attendance: { type: String, default: DEFAULT_ATTENDANCE },
    grade: { type: String, default: DEFAULT_GRADE },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  universityId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  role: {
    type: String,
    enum: ["Student", "Advisor", "Instructor"],
    default: "Student",
  },
  department: {
    type: String,
    default: "",
  },
  password: {
    type: String,
    required: true,
  },
  assignedAdvisor: {
    type: String,
    default: "Not assigned",
  },
  profilePicture: {
    type: String,
    default: "",
  },
  courses: {
    type: [courseRecordSchema],
    default: [],
  },
  advisingReviews: {
    type: Array,
    default: [
      {
        date: "2024-01-15",
        advisor: "Alaa Mohammed",
        summary:
          "Focus on improving understanding of the material and seek help when needed.",
      },
    ],
  },
  // studentReviews: {
  //   type: [
  //     {
  //       review: {
  //         type: String,
  //         required: true,
  //       },
  //       date: {
  //         type: Date,
  //         default: Date.now,
  //       },
  //     },
  //   ],
  //   default: [],
  // },
  registrationFinalized: {
    type: Boolean,
    default: false,
  },

  selectedCourses: {
    type: [String],
    default: [],
  },
  cart: {
    type: [String],
    default: [],
  },
  selectedStudents: {
    type: [String],
    default: [],
  },
  studentSelectionFinalized: {
    type: Boolean,
    default: false,
  },
  // Advisors only: at-risk courses collected into one advising review plan.
  reviewPlan: {
    type: [reviewPlanItemSchema],
    default: [],
  },
  reviewPlanFinalized: {
    type: Boolean,
    default: false,
  },
});

userSchema.pre("save", function (next) {
  this.courses.forEach((course) => {
    calculateCourseStatus(course);
  });

  next();
});

export default mongoose.model("User", userSchema);
