import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected at PORT ${process.env.PORT}`);
  } catch (err) {
    console.log("Error occured", err);
  }
};
