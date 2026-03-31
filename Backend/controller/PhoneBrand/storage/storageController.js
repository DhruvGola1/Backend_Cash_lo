// storageController.js
import { storeModel } from "../../../models/Phone/storageSchema/userStorageSchema.js";

////////////////////// ADD STORAGE //////////////////////
// const addStorage = async (req, res) => {
//   try {
//     const { modelcd, storages } = req.body;

//     if (!modelcd) {
//       return res.status(400).json({ success: false, message: "Select Model" });
//     }

//     if (!storages || !Array.isArray(storages) || storages.length === 0) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Add at least one storage" });
//     }

//     // Validate each storage item
//     for (const item of storages) {
//       if (!item.storage || !item.price) {
//         return res.status(400).json({
//           success: false,
//           message: "Each storage entry must have storage and price",
//         });
//       }
//     }

//     // Check if modelcd already exists
//     const existing = await storeModel.findOne({ modelcd });
//     if (existing) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "Storage for this model already exists. Please update instead.",
//       });
//     }

//     // Generate storecd
//     const lastStorage = await storeModel.findOne({}).sort({ storecd: -1 });
//     let newCode = "ST001";
//     if (lastStorage?.storecd) {
//       const lastNumber = parseInt(lastStorage.storecd.replace("ST", ""));
//       newCode = `ST${String(lastNumber + 1).padStart(3, "0")}`;
//     }

//     const newStorage = await storeModel.create({
//       storecd: newCode,
//       modelcd,
//       storages,
//     });

//     res.status(201).json({
//       success: true,
//       message: "Storage added successfully",
//       data: newStorage,
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({ success: false, message: "Server Error" });
//   }
// };

const addStorage = async (req, res) => {
  try {
    const { modelcd, storages } = req.body;

    if (!modelcd) {
      return res.status(400).json({ success: false, message: "Select Model" });
    }

    if (!storages || !Array.isArray(storages) || storages.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Add at least one storage" });
    }

    // Validate each storage item
    for (const item of storages) {
      if (!item.storage || !item.price) {
        return res.status(400).json({
          success: false,
          message: "Each storage entry must have storage and price",
        });
      }
    }

    // Check if modelcd already exists
    const existing = await storeModel.findOne({ modelcd });
    if (existing) {
      return res.status(400).json({
        success: false,
        message:
          "Storage for this model already exists. Please update instead.",
      });
    }

    // Generate storecd
    const lastStorage = await storeModel.findOne({}).sort({ storecd: -1 });
    let newCode = "ST001";
    if (lastStorage?.storecd) {
      const lastNumber = parseInt(lastStorage.storecd.replace("ST", ""));
      newCode = `ST${String(lastNumber + 1).padStart(3, "0")}`;
    }

    // ✅ Inject modelcd into each storage item
    const enrichedStorages = storages.map((item) => ({
      modelcd,
      storage: item.storage,
      price: item.price,
    }));

    const newStorage = await storeModel.create({
      storecd: newCode,
      modelcd,
      storages: enrichedStorages,
    });

    res.status(201).json({
      success: true,
      message: "Storage added successfully",
      data: newStorage,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

////////////////////// GET ALL STORAGE //////////////////////
const getAllStorage = async (req, res) => {
  try {
    const data = await storeModel.aggregate([
      {
        $lookup: {
          from: "models",
          localField: "modelcd",
          foreignField: "modelcd",
          as: "modelData",
        },
      },
      {
        $unwind: { path: "$modelData", preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: "brands",
          localField: "modelData.brandcd",
          foreignField: "code",
          as: "brandData",
        },
      },
      {
        $unwind: { path: "$brandData", preserveNullAndEmptyArrays: true },
      },
      {
        $unwind: { path: "$storages", preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          _id: 1,
          // ✅ Unique key per row: parentId + storage value combined
          rowId: {
            $concat: [
              { $toString: "$_id" },
              "-",
              { $ifNull: ["$storages.storage", "null"] },
            ],
          },
          storecd: 1,
          storage: "$storages.storage",
          price: "$storages.price",
          model: "$modelData.model",
          modelcd: "$modelData.modelcd",
          brand: "$brandData.brand",
          brandcd: "$brandData.code",
        },
      },
    ]);

    res.status(200).json(data);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
};

////////////////////// FIND STORAGE BY ID //////////////////////
const findStorageByid = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await storeModel.findById(id);
    if (!response) {
      return res
        .status(404)
        .json({ success: false, message: "Storage not found" });
    }
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

////////////////////// UPDATE STORAGE //////////////////////
const updateStoreData = async (req, res) => {
  try {
    const { id } = req.params;
    const { modelcd, storages } = req.body;

    if (!modelcd) {
      return res.status(400).json({ success: false, message: "Select Model" });
    }

    if (!storages || !Array.isArray(storages) || storages.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Add at least one storage" });
    }

    // Validate each storage item
    for (const item of storages) {
      if (!item.storage || !item.price) {
        return res.status(400).json({
          success: false,
          message: "Each storage entry must have storage and price",
        });
      }
    }

    const updated = await storeModel.findByIdAndUpdate(
      id,
      { modelcd, storages },
      { new: true },
    );

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Storage not found" });
    }

    res.status(200).json({
      success: true,
      message: "Storage updated successfully",
      data: updated,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

////////////////////// DELETE STORAGE //////////////////////
const deleteStorageData = async (req, res) => {
  try {
    const { id } = req.params;
    await storeModel.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: "Deleted Successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

const getStorageByCode = async (req, res) => {
  try {
    const { code } = req.params;
    const response = await storeModel.find({ modelcd: code });
    if (!response) {
      res.status(400).json({ message: "Storage Not found" });
      return;
    }
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
  }
};

export {
  addStorage,
  getAllStorage,
  findStorageByid,
  updateStoreData,
  deleteStorageData,
  getStorageByCode,
};
