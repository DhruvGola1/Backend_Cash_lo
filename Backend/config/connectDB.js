import mongoose from "mongoose";

const connectDB = async (DATABASE_URL) => {
  try {
    const DB_OPTION = {
      dbName: "Tally_Version",
    };
    await mongoose.connect(DATABASE_URL, DB_OPTION);
    console.log("Your DataBase Connected Succesfully");
  } catch (error) {
    console.log(error);
  }
};

export default connectDB;
