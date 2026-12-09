import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import dns from "node:dns";
import User, {
  DEFAULT_ATTENDANCE,
  DEFAULT_GRADE,
  DEFAULT_PLAN,
} from "./models/User.js";
import { evaluateRisk } from "./models/riskRules.js";
import Course from "./models/Course.js";
import Review from "./models/Review.js";
import AdviserReview from "./models/AdviserReview.js";

dotenv.config();

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json({ limit: "3mb" }));

const defaultCourses = [
  { code: "CS101", name: "Introduction to Programming" },
  { code: "CS201", name: "Data Structures" },
  { code: "CS302", name: "Database Systems" },
  { code: "CS309", name: "Software Engineering" },
  { code: "MATH201", name: "Linear Algebra" },
  { code: "PHYS101", name: "General Physics" },
];

let ready = null;

async function prepare() {
  await mongoose.connect(process.env.MONGO_URI);

  const courseCount = await Course.countDocuments();
  if (courseCount === 0) {
    await Course.insertMany(defaultCourses);
  }

  await migrateCourseRecords();
  await migrateReviewDetails();
}

app.use(async (req, res, next) => {
  try {
    if (!ready) ready = prepare();
    await ready;
    next();
  } catch (error) {
    ready = null;
    console.error("Database connection failed:", error.message);
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.get("/", (req, res) => {
  res.send("Backend is running");
});

async function attachCourseReviews(courses) {
  const courseCodes = courses.map((course) => course.code);
  const reviews = await AdviserReview.find({
    courseCode: { $in: courseCodes },
  })
    .sort({ date: 1 })
    .lean();
  const reviewsByCourseCode = new Map();

  reviews.forEach((review) => {
    const courseReviews = reviewsByCourseCode.get(review.courseCode) || [];
    courseReviews.push(review);
    reviewsByCourseCode.set(review.courseCode, courseReviews);
  });

  return courses.map((course) => ({
    ...course,
    reviews: reviewsByCourseCode.get(course.code) || [],
  }));
}

function sendError(res, error, message) {
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID." });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  console.error(message, error);
  res.status(500).json({ message });
}

function isValidImage(image) {
  return (
    typeof image === "string" &&
    image.startsWith("data:image/") &&
    image.length <= 2000000
  );
}

async function findInstructor(userId) {
  if (!userId) return null;
  const user = await User.findById(userId);
  if (!user || user.role !== "Instructor") return null;
  return user;
}

async function findAdvisor(userId) {
  if (!userId) return null;
  const user = await User.findById(userId);
  if (!user || user.role !== "Advisor") return null;
  return user;
}

app.post("/api/register", async (req, res) => {
  try {
    const { fullName, email, universityId, role, department, password } = req.body;

    if (!fullName || !email || !universityId || !password) {
      return res.status(400).json({ message: "All required fields must be filled" });
    }

    if (role === "Student" && !department) {
      return res.status(400).json({ message: "Department is required for students" });
    }

    const user = await User.create({
      fullName,
      email,
      universityId,
      role,
      department,
      password
    });

    const userData = user.toObject();
    delete userData.password;

    res.status(201).json(userData);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email or University ID already exists" });
    }
    res.status(400).json({ message: error.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const userData = user.toObject();
    delete userData.password;
    delete userData.profilePicture;

    res.status(200).json(userData);
  } catch (error) {
    res.status(500).json({ message: "Server error during login" });
  }
});

app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: "Invalid user ID" });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find().select("-password -profilePicture");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users" });
  }
});

app.patch("/api/users/:id/profile", async (req, res) => {
  try {
    const { fullName, email, department } = req.body;

    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ message: "Full name cannot be empty." });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const nextEmail = email.trim();
    const emailTaken = await User.findOne({
      email: nextEmail,
      _id: { $ne: user._id },
    });

    if (emailTaken) {
      return res.status(409).json({ message: "Email is already in use." });
    }

    const previousName = user.fullName;

    user.fullName = fullName.trim();
    user.email = nextEmail;
    user.department = department ? department.trim() : "";

    await user.save();

    if (user.role === "Advisor" && previousName !== user.fullName) {
      await User.updateMany(
        { role: "Student", assignedAdvisor: previousName },
        { assignedAdvisor: user.fullName },
      );
    }

    const userData = user.toObject();
    delete userData.password;

    res.status(200).json(userData);
  } catch (error) {
    sendError(res, error, "Error saving profile.");
  }
});

app.patch("/api/users/:id/picture", async (req, res) => {
  try {
    const { picture } = req.body;

    if (!isValidImage(picture)) {
      return res.status(400).json({
        message: "Please upload a valid image smaller than 1 MB.",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    user.profilePicture = picture;
    await user.save();

    res.status(200).json({ message: "Profile picture saved successfully." });
  } catch (error) {
    sendError(res, error, "Error saving profile picture.");
  }
});

app.delete("/api/users/:id/picture", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    user.profilePicture = "";
    await user.save();

    res.status(200).json({ message: "Profile picture removed successfully." });
  } catch (error) {
    sendError(res, error, "Error removing profile picture.");
  }
});

app.get("/api/reviews/:studentId", async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    const reviews = await Review.find({
      universityId: student.universityId,
    }).sort({ date: -1 });

    res.status(200).json({ reviews });
  } catch (error) {
    sendError(res, error, "Error fetching advising reviews.");
  }
});

app.get("/api/adviser-reviews/:studentId", async (req, res) => {
  try {
    const reviews = await AdviserReview.find({
      studentId: req.params.studentId,
      $or: [{ reviewType: "adviser" }, { reviewType: { $exists: false } }],
    }).sort({ date: -1 });

    res.status(200).json({ reviews });
  } catch (error) {
    sendError(res, error, "Error fetching adviser reviews.");
  }
});

app.post("/api/adviser-reviews", async (req, res) => {
  try {
    const { studentId, subject, review } = req.body;

    if (!subject?.trim() || !review?.trim()) {
      return res.status(400).json({
        message: "Subject and review are required.",
      });
    }

    const student = await User.findById(studentId);

    if (!student || student.role !== "Student") {
      return res.status(404).json({ message: "Student not found." });
    }

    const adviserName = student.assignedAdvisor;
    if (!adviserName || adviserName === "Not assigned") {
      return res.status(400).json({
        message: "This student has no assigned adviser.",
      });
    }

    const savedReview = await AdviserReview.create({
      reviewType: "adviser",
      studentId: student._id,
      studentName: student.fullName,
      universityId: student.universityId,
      adviserName,
      subject: subject.trim(),
      review: review.trim(),
    });

    res.status(201).json({ review: savedReview });
  } catch (error) {
    sendError(res, error, "Error submitting adviser review.");
  }
});

app.post("/api/reviews", async (req, res) => {
  try {
    const { studentId, review } = req.body;

    if (!review || !review.trim()) {
      return res.status(400).json({
        message: "Review cannot be empty.",
      });
    }

    const student = await User.findById(studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (student.role !== "Student") {
      return res.status(400).json({
        message: "Only students can submit advising reviews.",
      });
    }

    const savedReview = await Review.create({
      fullName: student.fullName,
      universityId: student.universityId,
      assignedAdvisor: student.assignedAdvisor || "Not assigned",
      review: review.trim(),
    });

    return res.status(201).json({
      message: "Review submitted successfully.",
      reviews: [savedReview],
    });
  } catch (error) {
    sendError(res, error, "Server error while submitting review.");
  }
});

app.patch("/api/users/:id/courses/:courseCode", async (req, res) => {
  try {
    const { id, courseCode } = req.params;
    const { field, value } = req.body;

    if (!["attendance", "grade", "plan"].includes(field)) {
      return res.status(400).json({
        message: "Only attendance, grade and plan can be updated.",
      });
    }

    const student = await User.findById(id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (student.role !== "Student") {
      return res.status(400).json({
        message: "User is not a student.",
      });
    }

    const course = student.courses.find((item) => item.course === courseCode);

    if (!course) {
      return res.status(404).json({
        message: "Course not found for this student.",
      });
    }

    if (field === "attendance") {
      const attendance = Number(String(value).trim().replace(/%$/, ""));

      if (!Number.isFinite(attendance) || attendance < 0 || attendance > 100) {
        return res.status(400).json({
          message: "Attendance must be between 0 and 100.",
        });
      }

      course.attendance = `${attendance}%`;
    } else if (field === "plan") {
      course.plan = String(value ?? "").trim();
    } else {
      const grade = String(value ?? "").trim();

      if (!grade) {
        return res.status(400).json({ message: "Grade cannot be empty." });
      }

      course.grade = grade;
    }

    student.markModified("courses");
    await student.save();

    res.status(200).json({
      message: "Student record updated successfully.",
      course,
    });
  } catch (error) {
    sendError(res, error, "Error updating student record.");
  }
});

app.get("/api/test", (req, res) => {
  res.send("Backend is running the latest version!");
});

app.get("/api/courses", async (req, res) => {
  try {
    const courses = await Course.find().sort({ code: 1 }).lean();
    res.status(200).json(await attachCourseReviews(courses));
  } catch (error) {
    sendError(res, error, "Error fetching courses.");
  }
});

app.get("/api/courses/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).lean();

    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    const [courseWithReviews] = await attachCourseReviews([course]);
    res.status(200).json(courseWithReviews);
  } catch (error) {
    sendError(res, error, "Error fetching course.");
  }
});

app.post("/api/courses", async (req, res) => {
  try {
    const { userId, code, name } = req.body;

    const instructorUser = await findInstructor(userId);

    if (!instructorUser) {
      return res.status(403).json({ message: "Only instructors can add courses." });
    }

    const cleanCode = String(code || "").trim();
    const cleanName = String(name || "").trim();

    if (!cleanCode || !cleanName) {
      return res.status(400).json({
        message: "Course code and course name are required.",
      });
    }

    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{1,19}$/.test(cleanCode)) {
      return res.status(400).json({
        message:
          "Course code must be 2-20 letters or numbers with no spaces (e.g. CS302).",
      });
    }

    if (cleanName.length > 100) {
      return res.status(400).json({
        message: "Course name must be 100 characters or less.",
      });
    }

    const course = await Course.create({
      code: cleanCode,
      name: cleanName,
    });

    res.status(201).json(course);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A course with this code already exists." });
    }
    sendError(res, error, "Error creating course.");
  }
});

app.put("/api/courses/:id", async (req, res) => {
  try {
    const { userId, name } = req.body;

    const instructorUser = await findInstructor(userId);

    if (!instructorUser) {
      return res.status(403).json({ message: "Only instructors can edit courses." });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    const cleanName = String(name || "").trim();

    if (!cleanName) {
      return res.status(400).json({ message: "Course name is required." });
    }

    if (cleanName.length > 100) {
      return res.status(400).json({
        message: "Course name must be 100 characters or less.",
      });
    }

    course.name = cleanName;

    await course.save();

    await User.updateMany(
      { "courses.course": course.code },
      { $set: { "courses.$[record].name": course.name } },
      { arrayFilters: [{ "record.course": course.code }] },
    );

    res.status(200).json(course);
  } catch (error) {
    sendError(res, error, "Error updating course.");
  }
});

app.delete("/api/courses/:id", async (req, res) => {
  try {
    const instructorUser = await findInstructor(req.query.userId);

    if (!instructorUser) {
      return res.status(403).json({ message: "Only instructors can delete courses." });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    await Course.findByIdAndDelete(req.params.id);
    await AdviserReview.deleteMany({ courseCode: course.code });

    await User.updateMany(
      {},
      {
        $pull: {
          selectedCourses: course.code,
          cart: course.code,
          courses: { course: course.code },
        },
      },
    );

    res.status(200).json({ message: "Course deleted successfully." });
  } catch (error) {
    sendError(res, error, "Error deleting course.");
  }
});

app.post("/api/courses/:id/reviews", async (req, res) => {
  try {
    const { userId, rating, comment } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.role !== "Student") {
      return res.status(403).json({ message: "Only students can review courses." });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    const stars = Number(rating);

    if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
      return res.status(400).json({ message: "Please choose a rating from 1 to 5." });
    }

    const cleanComment = String(comment || "").trim();

    if (cleanComment.length > 500) {
      return res.status(400).json({ message: "Comment must be 500 characters or less." });
    }

    const reviewFields = {
      studentName: user.fullName,
      universityId: user.universityId,
      courseCode: course.code,
      courseName: course.name,
      rating: stars,
      courseReview: cleanComment,
      date: new Date(),
    };
    let savedCourseReview = await AdviserReview.findOne({
      universityId: user.universityId,
      courseCode: course.code,
    });

    if (savedCourseReview) {
      Object.assign(savedCourseReview, reviewFields);
    } else {
      savedCourseReview = new AdviserReview({
        ...reviewFields,
      });
    }

    await savedCourseReview.save();

    const [courseWithReviews] = await attachCourseReviews([course.toObject()]);
    res.status(201).json(courseWithReviews);
  } catch (error) {
    sendError(res, error, "Error submitting review.");
  }
});

app.post("/api/users/:id/cart", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.role !== "Student" && user.role !== "Instructor") {
      return res.status(400).json({ message: "Only students and instructors can use the cart." });
    }

    const course = await Course.findOne({
      code: String(req.body.courseCode || "").trim().toUpperCase(),
    });

    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    if (user.selectedCourses.includes(course.code)) {
      return res.status(400).json({ message: "You are already registered in this course." });
    }

    if (!user.cart.includes(course.code)) {
      user.cart.push(course.code);
      await user.save();
    }

    res.status(200).json({ cart: user.cart });
  } catch (error) {
    sendError(res, error, "Error adding course to cart.");
  }
});

app.delete("/api/users/:id/cart/:courseCode", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    user.cart = user.cart.filter((code) => code !== req.params.courseCode);
    await user.save();

    res.status(200).json({ cart: user.cart });
  } catch (error) {
    sendError(res, error, "Error removing course from cart.");
  }
});

app.patch("/api/users/:id/registration", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (user.role !== "Student" && user.role !== "Instructor") {
      return res.status(400).json({
        message: "Only students and instructors can register for courses.",
      });
    }

    if (user.cart.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty.",
      });
    }

    const cartCourses = await Course.find({ code: { $in: user.cart } });

    cartCourses.forEach((course) => {
      if (!user.selectedCourses.includes(course.code)) {
        user.selectedCourses.push(course.code);
      }

      const hasRecord = user.courses.find((item) => item.course === course.code);

      if (user.role === "Student" && !hasRecord) {
        user.courses.push({
          course: course.code,
          name: course.name,
          attendance: DEFAULT_ATTENDANCE,
          grade: DEFAULT_GRADE,
          status: "Warning",
          plan: DEFAULT_PLAN,
        });
      }
    });

    user.cart = [];
    user.registrationFinalized = true;
    user.markModified("courses");

    await user.save();

    res.status(200).json({
      message: "Registration completed successfully.",
      selectedCourses: user.selectedCourses,
      courses: user.courses,
      cart: user.cart,
    });
  } catch (error) {
    sendError(res, error, "Error finalizing registration.");
  }
});

app.delete("/api/users/:id/courses/:courseCode", async (req, res) => {
  try {
    const { id, courseCode } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (user.role !== "Student" && user.role !== "Instructor") {
      return res.status(400).json({
        message: "Only students and instructors can delete their courses.",
      });
    }

    user.selectedCourses = user.selectedCourses.filter(
      (code) => code !== courseCode,
    );

    user.courses = user.courses.filter((course) => course.course !== courseCode);

    user.markModified("courses");

    await user.save();

    res.status(200).json({
      message: "Course deleted successfully.",
      selectedCourses: user.selectedCourses,
      courses: user.courses,
    });
  } catch (error) {
    sendError(res, error, "Error deleting course.");
  }
});

app.patch("/api/users/:id/student-selection", async (req, res) => {
  try {
    const { selectedStudents } = req.body;

    if (!Array.isArray(selectedStudents) || selectedStudents.length === 0) {
      return res.status(400).json({
        message: "Select at least one student.",
      });
    }

    const advisor = await User.findById(req.params.id);

    if (!advisor) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (advisor.role !== "Advisor") {
      return res.status(400).json({
        message: "Only advisors can select students.",
      });
    }

    const students = await User.find({
      _id: { $in: selectedStudents },
      role: "Student",
    });

    advisor.selectedStudents = students.map((student) => String(student._id));
    advisor.studentSelectionFinalized = true;

    await advisor.save();

    await User.updateMany(
      { _id: { $in: advisor.selectedStudents } },
      { assignedAdvisor: advisor.fullName },
    );

    res.status(200).json({
      message: "Student selection finalized successfully.",
      selectedStudents: advisor.selectedStudents,
      studentSelectionFinalized: advisor.studentSelectionFinalized,
    });
  } catch (error) {
    sendError(res, error, "Error finalizing student selection.");
  }
});

app.get("/api/users/:id/at-risk-alerts", async (req, res) => {
  try {
    const advisor = await findAdvisor(req.params.id);

    if (!advisor) {
      return res.status(403).json({ message: "Only advisors can view alerts." });
    }

    const students = await User.find({
      _id: { $in: advisor.selectedStudents },
      role: "Student",
    }).select("-password -profilePicture");

    const catalog = await Course.find().lean();
    const nameByCode = new Map(catalog.map((c) => [c.code, c.name]));

    const alerts = [];

    students.forEach((student) => {
      student.courses.forEach((record) => {
        if (!student.selectedCourses.includes(record.course)) return;

        const risk = evaluateRisk(record);
        if (!risk.atRisk) return;

        alerts.push({
          studentId: String(student._id),
          studentName: student.fullName,
          studentUniversityId: student.universityId,
          course: record.course,
          courseName: nameByCode.get(record.course) || record.name || "",
          attendance: record.attendance,
          grade: record.grade,
          reasons: risk.reasons,
        });
      });
    });

    alerts.sort(
      (a, b) =>
        a.studentName.localeCompare(b.studentName) ||
        a.course.localeCompare(b.course),
    );

    res.status(200).json({ alerts });
  } catch (error) {
    sendError(res, error, "Error loading at-risk alerts.");
  }
});

app.post("/api/users/:id/review-plan", async (req, res) => {
  try {
    const advisor = await findAdvisor(req.params.id);

    if (!advisor) {
      return res.status(403).json({ message: "Only advisors have a review plan." });
    }

    if (advisor.reviewPlanFinalized) {
      return res.status(400).json({
        message: "The review plan is finalized. Reopen it to make changes.",
      });
    }

    const { studentId } = req.body;
    const courseCode = String(req.body.courseCode || "").trim().toUpperCase();

    if (!advisor.selectedStudents.includes(String(studentId))) {
      return res.status(400).json({ message: "This student is not one of your students." });
    }

    const student = await User.findById(studentId);

    if (!student || student.role !== "Student") {
      return res.status(404).json({ message: "Student not found." });
    }

    const record = student.courses.find((item) => item.course === courseCode);

    if (!record || !student.selectedCourses.includes(courseCode)) {
      return res.status(404).json({ message: "Course not found for this student." });
    }

    if (!evaluateRisk(record).atRisk) {
      return res.status(400).json({
        message: "Only at-risk courses can be added to the review plan.",
      });
    }

    const exists = advisor.reviewPlan.some(
      (item) => item.student === String(student._id) && item.course === courseCode,
    );

    if (exists) {
      return res.status(409).json({ message: "This course is already in the review plan." });
    }

    const catalogCourse = await Course.findOne({ code: courseCode });

    advisor.reviewPlan.push({
      student: String(student._id),
      studentName: student.fullName,
      studentUniversityId: student.universityId,
      course: courseCode,
      courseName: catalogCourse?.name || record.name || "",
      attendance: record.attendance,
      grade: record.grade,
    });

    await advisor.save();

    res.status(201).json({
      reviewPlan: advisor.reviewPlan,
      reviewPlanFinalized: advisor.reviewPlanFinalized,
    });
  } catch (error) {
    sendError(res, error, "Error adding course to the review plan.");
  }
});

app.delete("/api/users/:id/review-plan/:studentId/:courseCode", async (req, res) => {
  try {
    const advisor = await findAdvisor(req.params.id);

    if (!advisor) {
      return res.status(403).json({ message: "Only advisors have a review plan." });
    }

    if (advisor.reviewPlanFinalized) {
      return res.status(400).json({
        message: "The review plan is finalized. Reopen it to make changes.",
      });
    }

    const { studentId, courseCode } = req.params;

    advisor.reviewPlan = advisor.reviewPlan.filter(
      (item) => !(item.student === studentId && item.course === courseCode),
    );

    await advisor.save();

    res.status(200).json({
      reviewPlan: advisor.reviewPlan,
      reviewPlanFinalized: advisor.reviewPlanFinalized,
    });
  } catch (error) {
    sendError(res, error, "Error removing course from the review plan.");
  }
});

app.patch("/api/users/:id/review-plan/finalize", async (req, res) => {
  try {
    const advisor = await findAdvisor(req.params.id);

    if (!advisor) {
      return res.status(403).json({ message: "Only advisors have a review plan." });
    }

    if (advisor.reviewPlan.length === 0) {
      return res.status(400).json({ message: "Your review plan is empty." });
    }

    advisor.reviewPlanFinalized = true;
    await advisor.save();

    res.status(200).json({
      message: "Review plan finalized successfully.",
      reviewPlan: advisor.reviewPlan,
      reviewPlanFinalized: true,
    });
  } catch (error) {
    sendError(res, error, "Error finalizing the review plan.");
  }
});

app.patch("/api/users/:id/review-plan/reopen", async (req, res) => {
  try {
    const advisor = await findAdvisor(req.params.id);

    if (!advisor) {
      return res.status(403).json({ message: "Only advisors have a review plan." });
    }

    advisor.reviewPlanFinalized = false;
    await advisor.save();

    res.status(200).json({
      reviewPlan: advisor.reviewPlan,
      reviewPlanFinalized: false,
    });
  } catch (error) {
    sendError(res, error, "Error reopening the review plan.");
  }
});

app.post("/api/users/:id/students", async (req, res) => {
  try {
    const advisor = await findAdvisor(req.params.id);

    if (!advisor) {
      return res.status(403).json({ message: "Only advisors can add students." });
    }

    const student = await User.findById(req.body.studentId);

    if (!student || student.role !== "Student") {
      return res.status(404).json({ message: "Student not found." });
    }

    const taken =
      student.assignedAdvisor &&
      student.assignedAdvisor !== "Not assigned" &&
      student.assignedAdvisor !== advisor.fullName;

    if (taken) {
      return res.status(409).json({
        message: "This student is already assigned to another advisor.",
      });
    }

    if (!advisor.selectedStudents.includes(String(student._id))) {
      advisor.selectedStudents.push(String(student._id));
    }

    advisor.studentSelectionFinalized = true;
    await advisor.save();

    student.assignedAdvisor = advisor.fullName;
    await student.save();

    res.status(200).json({
      message: "Student added successfully.",
      selectedStudents: advisor.selectedStudents,
    });
  } catch (error) {
    sendError(res, error, "Error adding student.");
  }
});

app.delete("/api/users/:id/students/:studentId", async (req, res) => {
  try {
    const advisor = await findAdvisor(req.params.id);

    if (!advisor) {
      return res.status(403).json({ message: "Only advisors can remove students." });
    }

    const { studentId } = req.params;

    advisor.selectedStudents = advisor.selectedStudents.filter(
      (id) => id !== studentId,
    );

    advisor.reviewPlan = advisor.reviewPlan.filter(
      (item) => item.student !== studentId,
    );

    await advisor.save();

    await User.updateOne(
      { _id: studentId, role: "Student", assignedAdvisor: advisor.fullName },
      { assignedAdvisor: "Not assigned" },
    );

    res.status(200).json({
      message: "Student removed successfully.",
      selectedStudents: advisor.selectedStudents,
      reviewPlan: advisor.reviewPlan,
    });
  } catch (error) {
    sendError(res, error, "Error removing student.");
  }
});

async function migrateCourseRecords() {
  const catalog = await Course.find().lean();
  const nameByCode = new Map(catalog.map((c) => [c.code, c.name]));

  const users = await User.collection
    .find({ "courses.0": { $exists: true } })
    .toArray();

  let updatedUsers = 0;

  for (const user of users) {
    let changed = false;

    const courses = user.courses.map((record) => {
      const next = { ...record };
      const fill = (key, value) => {
        if (next[key] === undefined || next[key] === null || next[key] === "") {
          next[key] = value;
          changed = true;
        }
      };

      fill("name", nameByCode.get(String(record.course).toUpperCase()) || "");
      fill("attendance", DEFAULT_ATTENDANCE);
      fill("grade", DEFAULT_GRADE);
      fill("plan", DEFAULT_PLAN);
      fill("status", "On Track");

      const status = evaluateRisk(next).atRisk ? "Warning" : "On Track";
      if (next.status !== status) {
        next.status = status;
        changed = true;
      }

      return next;
    });

    if (changed) {
      await User.collection.updateOne({ _id: user._id }, { $set: { courses } });
      updatedUsers += 1;
    }
  }

  if (updatedUsers > 0) {
    console.log(`Course records updated for ${updatedUsers} user(s)`);
  }
}

async function migrateReviewDetails() {
  const students = await User.find(
    {},
    "fullName email universityId department assignedAdvisor",
  ).lean();

  for (const student of students) {
    await Review.updateMany(
      { universityId: student.universityId },
      {
        $set: {
          studentId: student._id,
          fullName: student.fullName,
          email: student.email,
          universityId: student.universityId,
          department: student.department,
          assignedAdvisor: student.assignedAdvisor,
        },
      },
    );
  }
}

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
