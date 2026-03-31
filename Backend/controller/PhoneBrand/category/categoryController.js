import categoryModel from "../../../models/Phone/categoryChema/categorySchema.js";

const createCategory = async (req, res) => {
  try {
    const { category } = req.body;

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Category is required",
      });
    }

    // Get last category
    const lastCategory = await categoryModel
      .findOne({})
      .sort({ createdAt: -1 });

    let newCode = "CAT001";

    if (lastCategory && lastCategory.categCd) {
      const lastNumber = parseInt(lastCategory.categCd.replace("CAT", ""));
      const nextNumber = lastNumber + 1;

      newCode = `CAT${String(nextNumber).padStart(3, "0")}`;
    }

    const newCategory = await categoryModel.create({
      categCd: newCode,
      category,
    });

    res.status(201).json({
      success: true,
      message: "Category Created Successfully",
      data: newCategory,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

const getAllCategories = async (req, res) => {
  try {
    const categories = await categoryModel.find();
    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Error fetching categories",
    });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { category } = req.body;

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const updatedCategory = await categoryModel.findByIdAndUpdate(
      id,
      { category },
      { new: true },
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updatedCategory,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Error updating category",
    });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    await categoryModel.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Error deleting category",
    });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await categoryModel.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Error fetching category",
    });
  }
};

export {
  createCategory,
  deleteCategory,
  updateCategory,
  getAllCategories,
  getCategoryById,
};
