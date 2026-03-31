// import { formModel } from "../../../models/Phone/formSchema/userFormSchema.js";

// const addUserForm = async (req, res) => {
//   try {
//     console.log(req.body);
//     const { fullName, addressLine1, addressLine2, city, pincode, timeSlot } =
//       req.body;

//     if (!fullName || !addressLine1 || !city || !pincode || !timeSlot) {
//       return res.json({ message: "Please Fill All required Fields" });
//     }
//     const data = await formModel.create({
//       fullName: fullName,
//       addressLine1: addressLine1,
//       addressLine2: addressLine2 ?? "",
//       city: city,
//       pincode: pincode,
//       timeSlot: timeSlot,
//     });
//     res.status(200).json(data);
//   } catch (error) {
//     console.log(error);
//   }
// };

// export { addUserForm };

import { formModel } from "../../../models/Phone/formSchema/userFormSchema.js";

const addUserForm = async (req, res) => {
  try {
    console.log(req.body);

    const {
      // Device
      deviceType,
      brand,
      model,
      storage,
      // Condition
      condition,
      // Pricing
      basePrice,
      priceMin,
      priceMax,
      // Contact
      phoneNumber,
      // Address
      fullName,
      addressLine1,
      addressLine2,
      city,
      pincode,
      timeSlot,
    } = req.body;

    // Validate required fields
    if (
      !deviceType ||
      !brand ||
      !model ||
      !storage ||
      !condition?.screen ||
      !condition?.working ||
      !condition?.body ||
      !basePrice ||
      !priceMin ||
      !priceMax ||
      !phoneNumber ||
      !fullName ||
      !addressLine1 ||
      !city ||
      !pincode ||
      !timeSlot
    ) {
      return res
        .status(400)
        .json({ message: "Please fill all required fields" });
    }

    const data = await formModel.create({
      deviceType,
      brand,
      model,
      storage,
      condition,
      basePrice,
      priceMin,
      priceMax,
      phoneNumber,
      fullName,
      addressLine1,
      addressLine2: addressLine2 ?? "",
      city,
      pincode,
      timeSlot,
    });

    res.status(200).json({ message: "Order submitted successfully", data });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllFormsController = async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const forms = await formModel.find(query).sort({ createdAt: -1 });
    const total = await formModel.countDocuments();
    const pending = await formModel.countDocuments({ status: "pending" });
    const approved = await formModel.countDocuments({ status: "approved" });
    const rejected = await formModel.countDocuments({ status: "rejected" });
    return res.status(200).json({
      status: "Success",
      data: forms,
      counts: { total, pending, approved, rejected },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update form status (approve / reject)
const updateFormStatusController = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["approved", "rejected", "pending"].includes(status)) {
      return res
        .status(400)
        .json({ status: "Failed", message: "Invalid status value" });
    }
    const form = await formModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );
    if (!form)
      return res
        .status(404)
        .json({ status: "Failed", message: "Form not found" });
    return res
      .status(200)
      .json({ status: "Success", message: `Request ${status}`, data: form });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export { addUserForm, getAllFormsController, updateFormStatusController };
