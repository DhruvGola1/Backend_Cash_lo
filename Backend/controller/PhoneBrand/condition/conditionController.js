import mongoose from "mongoose";
import { conditionModel } from "../../../models/Phone/conditionsSchema/userConditionChema.js";
import { brandName } from "../../../models/Phone/brandSchema/useBrandSchema.js";

const addCondition = async (req, res) => {
  try {
    const { storecd, condition, percent } = req.body;
    if (!storecd || !condition || !percent) {
      return res.json({ message: "All fields Required" });
    }
    const count = await conditionModel.countDocuments();
    const concdvalue = `concd${count + 1}`;
    const data = await conditionModel.create({
      storecd: storecd,
      condition: condition,
      percent: percent,
      concd: concdvalue,
    });
    res.status(200).json(data);
  } catch (error) {
    console.log(error);
  }
};

// const getAllCondition = async (req, res) => {
//   try {
//     const getAll = await conditionModel.find();
//     return res.status(200).json(getAll);
//   } catch (error) {
//     console.log(error);
//   }
// };

const getAllCondition = async (req, res) => {
  try {
    const getAll = await conditionModel.aggregate([
      {
        $lookup: {
          from: "storages",
          localField: "storecd",
          foreignField: "storecd",
          as: "storageData",
        },
      },
      {
        $unwind: "$storageData",
      },
      {
        $lookup: {
          from: "models",
          localField: "storageData.modelcd",
          foreignField: "modelcd",
          as: "modelData",
        },
      },
      {
        $unwind: "$modelData",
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
        $unwind: "$brandData",
      },
      {
        $project: {
          percent: 1,
          condition: 1,
          concd: 1,

          brandCode: "$brandData.code",
          brandName: "$brandData.brand",

          modelCode: "$modelData.modelcd",
          modelName: "$modelData.model",

          storage: "$storageData.storage",
          price: "$storageData.price",
        },
      },
    ]);

    res.status(200).json(getAll);
  } catch (error) {
    console.log(error);
  }
};

const getDataById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      res.json({ message: "Send the Id" });
    }
    const getData = await conditionModel.findById(id);
    if (getData) {
      res.json(getData);
    }
  } catch (error) {
    console.log(error);
  }
};

const updateCondition = async (req, res) => {
  try {
    const { id } = req.params;
    const { storecd, condition, percent } = req.body;
    console.log(req.params, req.body);
    const response = await conditionModel.findByIdAndUpdate(id, {
      storecd: storecd,
      condition: condition,
      percent: percent,
    });
    if (response) {
      res.json(response);
    }
  } catch (error) {
    console.log(error);
  }
};

const deleteCondition = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await conditionModel.findByIdAndDelete(id);
    res.json(data);
  } catch (error) {
    console.log(error);
  }
};

export {
  addCondition,
  getAllCondition,
  getDataById,
  updateCondition,
  deleteCondition,
};
