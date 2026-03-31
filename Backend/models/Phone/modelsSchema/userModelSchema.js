import mongoose from "mongoose";

const modelSchema = new mongoose.Schema(
  {
    brandcd: { type: String, require: true },
    model: { type: String, require: true },
    modelcd: { type: String, require: true },
  },
  { timestamps: true },
);

const brandModel = mongoose.model("Model", modelSchema);

export { brandModel };
