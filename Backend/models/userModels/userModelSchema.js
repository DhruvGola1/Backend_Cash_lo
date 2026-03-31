import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: String,
    phone: String,
    email: { type: String, unique: true },
    password: String,
    city: String,
    address: String,
  },
  { timestamps: true },
);

const userModel = mongoose.model("UserDetails", userSchema);

export { userModel };
