// import mongoose from "mongoose";

// const formSchema = new mongoose.Schema(
//   {
//     fullName: { type: String, require: true, trim: true },
//     addressLine1: { type: String, require: true, trim: true },
//     addressLine2: { type: String, trim: true },
//     city: { type: String, require: true, trim: true },
//     pincode: { type: Number, require: true, trim: true },
//     timeSlot: { type: String, require: true, trim: true },
//   },
//   {
//     timestamps: true,
//   },
// );

// const formModel = mongoose.model("userForm", formSchema);

// export { formModel };

import mongoose from "mongoose";

const formSchema = new mongoose.Schema(
  {
    // Device Info
    deviceType: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    storage: { type: String, required: true, trim: true },

    // Condition
    condition: {
      screen: { type: String, enum: ["yes", "no"], required: true },
      working: { type: String, enum: ["yes", "no"], required: true },
      body: { type: String, enum: ["yes", "no"], required: true },
    },

    // Pricing
    basePrice: { type: Number, required: true },
    priceMin: { type: Number, required: true },
    priceMax: { type: Number, required: true },

    // Contact
    phoneNumber: { type: String, required: true, trim: true },

    // Pickup Address
    fullName: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    timeSlot: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

const formModel = mongoose.model("userForm", formSchema);
export { formModel };
