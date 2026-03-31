import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    categCd: {
      type: String,
      unique: true,
    },
    category: {
      type: String,
      trim: true,
      required: true,
    },
  },
  { timestamps: true },
);

const categoryModel = mongoose.model("category", categorySchema);

export default categoryModel;
