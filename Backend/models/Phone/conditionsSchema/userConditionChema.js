import mongoose from "mongoose";

const condtiionSchema = new mongoose.Schema(
  {
    percent: { type: String, require: true, trim: true },
    storecd: { type: String, require: true, trim: true },
    condition: { type: String, require: true, trim: true },
    concd: { type: String, require: true, trim: true },
  },
  {
    timestamps: true,
  },
);

const conditionModel = mongoose.model("Condition", condtiionSchema);

export { conditionModel };
