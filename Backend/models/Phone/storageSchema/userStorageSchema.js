// userStorageSchema.js
import mongoose from "mongoose";

const storageItemSchema = new mongoose.Schema(
  {
    modelcd: { type: String, required: true },
    storage: { type: String, required: true },
    price: { type: String, required: true },
  },
  { _id: false },
);

const storageSchema = new mongoose.Schema(
  {
    storecd: { type: String, required: true, unique: true },
    modelcd: { type: String, required: true, unique: true },
    storages: { type: [storageItemSchema], required: true, default: [] },
  },
  {
    timestamps: true,
  },
);

const storeModel = mongoose.model("Storage", storageSchema);

export { storeModel };
