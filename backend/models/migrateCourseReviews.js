import mongoose from "mongoose";
import dotenv from "dotenv";
import Course from "./Course.js";
import User from "./User.js";
import AdviserReview from "./AdviserReview.js";

dotenv.config();
mongoose.set("autoIndex", false);

async function migrateCourseReviews() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not configured in backend/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const indexes = await AdviserReview.collection.listIndexes().toArray();
  const oldIndexes = indexes.filter(
    ({ key }) =>
      key.courseId === 1 ||
      (key.reviewType === 1 && key.universityId === 1 && key.courseCode === 1),
  );
  for (const index of oldIndexes) {
    await AdviserReview.collection.dropIndex(index.name);
  }

  const existingReviews = await AdviserReview.collection
    .find({ courseCode: { $exists: true } })
    .toArray();
  let normalized = 0;
  let skipped = 0;

  for (const oldReview of existingReviews) {
    const student = oldReview.studentId
      ? await User.findById(oldReview.studentId).lean()
      : await User.findOne({ universityId: oldReview.universityId }).lean();
    const studentName = oldReview.studentName || student?.fullName;
    const universityId = oldReview.universityId || student?.universityId;

    if (
      !studentName ||
      !universityId ||
      !oldReview.courseCode ||
      !oldReview.courseName ||
      !Number.isInteger(oldReview.rating)
    ) {
      skipped += 1;
      continue;
    }

    await AdviserReview.collection.replaceOne(
      { _id: oldReview._id },
      {
        _id: oldReview._id,
        studentName,
        universityId,
        courseCode: oldReview.courseCode,
        courseName: oldReview.courseName,
        rating: oldReview.rating,
        courseReview: oldReview.courseReview ?? oldReview.comment ?? "",
        date: oldReview.date || new Date(),
      },
    );
    normalized += 1;
  }

  const courses = await Course.collection
    .find({ "reviews.0": { $exists: true } })
    .toArray();
  let copied = 0;
  let unresolved = 0;

  for (const course of courses) {
    for (const oldReview of course.reviews || []) {
      if (!mongoose.isValidObjectId(oldReview.userId)) {
        skipped += 1;
        unresolved += 1;
        continue;
      }

      const student = await User.findById(oldReview.userId).lean();
      if (!student || student.role !== "Student") {
        skipped += 1;
        unresolved += 1;
        continue;
      }

      const exists = await AdviserReview.exists({
        universityId: student.universityId,
        courseCode: course.code,
      });

      if (exists) {
        skipped += 1;
        continue;
      }

      await AdviserReview.create({
        studentName: oldReview.userName || student.fullName,
        universityId: student.universityId,
        courseCode: course.code,
        courseName: course.name,
        rating: oldReview.rating,
        courseReview: oldReview.comment || "",
        date: oldReview.date || new Date(),
      });
      copied += 1;
    }
  }

  if (unresolved > 0) {
    throw new Error(
      `Could not migrate ${unresolved} embedded course review(s); leaving Course.reviews intact.`,
    );
  }

  await Course.collection.updateMany(
    { reviews: { $exists: true } },
    { $unset: { reviews: "" } },
  );

  await AdviserReview.collection.createIndex(
    { universityId: 1, courseCode: 1 },
    {
      unique: true,
      partialFilterExpression: { courseCode: { $exists: true } },
    },
  );

  console.log(
    `Normalized ${normalized} review(s), copied ${copied}, skipped ${skipped}.`,
  );
}

migrateCourseReviews()
  .catch((error) => {
    console.error("Course review migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
