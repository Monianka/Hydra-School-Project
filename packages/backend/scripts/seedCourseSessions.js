const mongoose = require("mongoose");
require("dotenv").config();
const Course = require("../models/Course");
const CourseSession = require("../models/CourseSession");

async function seedCourseSession() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is required");
    }
    const mongoOptions = process.env.MONGODB_DB
      ? { dbName: process.env.MONGODB_DB }
      : {};
    await mongoose.connect(process.env.MONGODB_URI, mongoOptions);
    const course = await Course.findOne({
      slug: "padi-open-water-diver",
      active: true,
    });
    if (!course) {
      throw new Error("Active course not found");
    }
    const startsAt = new Date("2027-06-14T09:00:00.000Z");
    const result = await CourseSession.updateOne(
      {
        courseId: course._id,
        startsAt,
        location: "Stoney Cove",
      },
      {
        $set: {
          active: true,
          capacity: 8,
          bookedPlaces: 0,
        },
        $setOnInsert: {
          courseId: course._id,
          startsAt,
          location: "Stoney Cove",
          capacity: 8,
          bookedPlaces: 0,
        },
      },
      {
        upsert: true,
        runValidators: true,
      },
    );
    console.log("Course session seeded sucessfully");
    console.log({
      matched: result.matchedCount,
      modified: result.modifiedCount,
      insertedId: result.upsertedId,
    });
  } catch (error) {
    console.log("Failed to seed course session:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedCourseSession();
