import { brandName } from "../../../models/Phone/brandSchema/useBrandSchema.js";
import categoryModel from "../../../models/Phone/categoryChema/categorySchema.js";

const addNewBrands = async (req, res) => {
  try {
    const { brand, categCd } = req.body;

    if (!brand) {
      return res.status(400).json({
        success: false,
        message: "Enter Brand Name",
      });
    }

    if (!categCd) {
      return res.status(400).json({
        success: false,
        message: "Select Category",
      });
    }

    // Get last brand
    const lastBrand = await brandName.findOne({}).sort({ createdAt: -1 });

    let newCode = "BR001";

    if (lastBrand && lastBrand.code) {
      const lastNumber = parseInt(lastBrand.code.replace("BR", ""));
      const nextNumber = lastNumber + 1;

      newCode = `BR${String(nextNumber).padStart(3, "0")}`;
    }

    const newBrand = await brandName.create({
      brand,
      code: newCode,
      categCd,
    });

    res.status(201).json({
      success: true,
      message: "Brand added successfully",
      data: newBrand,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

const updateBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const { brand, categCd } = req.body;

    if (!brand) {
      return res.status(400).json({
        message: "Brand name is required",
      });
    }

    const updated = await brandName.findByIdAndUpdate(
      id,
      {
        brand: brand,
        categCd: categCd,
      },
      { new: true }, //  return updated document
    );

    if (!updated) {
      return res.status(404).json({
        message: "Brand not found",
      });
    }

    res.status(200).json({
      message: "Brand updated successfully",
      data: updated,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

const deleteBrand = async (req, res) => {
  try {
    const { id } = req.params;

    await brandName.findByIdAndDelete(id);

    res.status(200).json({
      message: "Brand deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

const getBrandById = async (req, res) => {
  try {
    console.log(req.params);
    const { id } = req.params;
    const brand = await brandName.findById(id);
    if (!brand) {
      return res.status(404).json({
        message: "Brand not found",
      });
    }
    res.status(200).json({
      data: brand,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server error",
    });
  }
};

// const getAllBrands = async (req, res) => {
//   try {
//     const getData = await brandName.find();
//     res.status(200).json(getData);
//   } catch (error) {
//     console.log(error);
//     res.status(501).json({
//       message: "Server error",
//     });
//   }
// };

const getAllBrands = async (req, res) => {
  try {
    const getData = await brandName.aggregate([
      {
        $lookup: {
          from: "categories", // collection name
          localField: "categCd",
          foreignField: "categCd",
          as: "categoryData",
        },
      },
      {
        $unwind: "$categoryData",
      },
      {
        $project: {
          brand: 1,
          code: 1,
          categCd: 1,
          category: "$categoryData.category",
        },
      },
    ]);

    res.status(200).json(getData);
  } catch (error) {
    console.log(error);
    res.status(501).json({
      message: "Server error",
    });
  }
};

const getAllBrandByCode = async (req, res) => {
  try {
    const { code } = req.params;

    const data = await brandName.find({ categCd: code });

    if (!data.length) {
      return res.status(404).json({
        message: "No brands found for this category",
      });
    }

    res.status(200).json(data);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

export {
  addNewBrands,
  getAllBrands,
  getBrandById,
  updateBrand,
  deleteBrand,
  getAllBrandByCode,
};
