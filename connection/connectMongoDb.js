import mongoose from "mongoose";

const connectMDB = async () => {
  try {
    await mongoose.connect("mongodb://localhost:27017/authRoles");
    console.info("Connected to Mongo db server !");
  } catch (err) {
    console.error("Couldn't connect to mongo db server:", err);
  }
};

export { connectMDB };
