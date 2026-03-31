import mongoose from "mongoose";
import { brandModel } from "../../../models/Phone/modelsSchema/userModelSchema.js";
import { brandName } from "../../../models/Phone/brandSchema/useBrandSchema.js";

const addBrandModel = async (req, res) => {
  try {
    const { brandcd, model } = req.body;

    if (!brandcd || !model) {
      return res.status(400).json({
        success: false,
        message: "Fill all required fields",
      });
    }

    // Get last model
    const lastModel = await brandModel.findOne({}).sort({ modelcd: -1 });

    let newCode = "MO001";

    if (lastModel && lastModel.modelcd) {
      const lastNumber = parseInt(lastModel.modelcd.replace("MO", ""));
      const nextNumber = lastNumber + 1;

      newCode = `MO${String(nextNumber).padStart(3, "0")}`;
    }

    const dataSend = await brandModel.create({
      brandcd,
      model,
      modelcd: newCode,
    });

    res.status(201).json({
      success: true,
      message: "Model added successfully",
      data: dataSend,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

const getBrandModelById = async (req, res) => {
  try {
    const { id } = req.params;
    const response = await brandModel.findById(id);
    console.log(response);
    let brand;
    if (response.brandcd) {
      brand = await brandName.findOne({ code: response.brandcd }, { brand: 1 });
    }
    const result = response.toObject();
    result.brand = brand?.brand || null;
    res.status(200).json(result);
  } catch (error) {
    console.log(error);
  }
};

// const findAllData = async (req, res) => {
//   try {
//     const findData = await brandModel.find();
//     let brand;
//     if (findData.brandcd) {
//       brand = await brandName.findOne({ code: findData.brandcd }, { brand: 1 });
//     }
//     const result = findData.toObject();
//     result.brand = brand?.brand || null;
//     res.status(200).json(findData);
//   } catch (error) {
//     console.log(error);
//   }
// };
const findAllData = async (req, res) => {
  try {
    const findData = await brandModel.find();

    const result = [];

    for (let item of findData) {
      const brand = await brandName.findOne(
        { code: item.brandcd },
        { brand: 1 },
      );

      const obj = item.toObject();

      obj.brand = brand?.brand || null;

      result.push(obj);
    }

    res.status(200).json(result);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server error",
    });
  }
};

const updateModel = async (req, res) => {
  try {
    const { id } = req.params;
    const { brandcd, model } = req.body;
    if (!brandcd || !model) {
      return res.json({ message: "Fileds Are Required" });
    }
    const resData = await brandModel.findByIdAndUpdate(id, {
      brandcd: brandcd,
      model: model,
    });
    if (resData) {
      res.status(200).json(resData);
    }
  } catch (error) {
    console.log(error);
  }
};

const deleteModelData = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.json({ message: "Send Model Id" });
    }
    const response = await brandModel.findByIdAndDelete(id);
    if (response) {
      res.json({
        message: "Delete Successfully",
      });
    }
  } catch (error) {
    console.log(error);
  }
};

/////Public Controller///

const findBrandByCode = async (req, res) => {
  try {
    const { code } = req.params;
    const data = await brandModel.find({ brandcd: code });
    if (!data.length) {
      return res.status(404).json({
        message: "No Model Found found for this Brand",
      });
    }
    res.status(200).json(data);
  } catch (error) {
    console.log(error);
  }
};

export {
  addBrandModel,
  findAllData,
  getBrandModelById,
  updateModel,
  deleteModelData,
  findBrandByCode,
};
