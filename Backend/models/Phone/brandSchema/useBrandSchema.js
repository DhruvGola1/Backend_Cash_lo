import mongoose from "mongoose";

const brandSchema = new mongoose.Schema(
  {
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      unique: true,
    },
    categCd: {
      type: String,
      unique: true,
      trim: true,
    },
  },
  { timestamps: true },
);

const brandName = mongoose.model("Brand", brandSchema);

export { brandName };
