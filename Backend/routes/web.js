import express from "express";

import {
  forgotPasswordController,
  getAdminController,
  logoutController,
  refreshTokenController,
  resetPassword,
  signupController,
  updateAdminController,
  updateForgotPassword,
  userLoginController,
  verifyTokenController,
} from "../controller/users/userController.js";
import { authMiddleware } from "../authentication/authMiddleWare.js";
import {
  addNewBrands,
  deleteBrand,
  getAllBrandByCode,
  getAllBrands,
  getBrandById,
  updateBrand,
} from "../controller/PhoneBrand/brands/brandsController.js";
import {
  addBrandModel,
  deleteModelData,
  findAllData,
  findBrandByCode,
  getBrandModelById,
  updateModel,
} from "../controller/PhoneBrand/models/brandModelController.js";
import {
  addStorage,
  deleteStorageData,
  findStorageByid,
  getAllStorage,
  getStorageByCode,
  updateStoreData,
} from "../controller/PhoneBrand/storage/storageController.js";
import {
  addCondition,
  deleteCondition,
  getAllCondition,
  getDataById,
  updateCondition,
} from "../controller/PhoneBrand/condition/conditionController.js";
import {
  addUserForm,
  getAllFormsController,
  updateFormStatusController,
} from "../controller/PhoneBrand/formController/userFormController.js";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
} from "../controller/PhoneBrand/category/categoryController.js";
import {
  sendOTP,
  verifyOTP,
} from "../controller/PhoneBrand/authOTPController.js";

const router = express.Router();

// ─── Auth Routes ──────────────────────────────────────────
router.post("/signup", signupController);
router.post("/login", userLoginController);
router.post("/refresh-token", refreshTokenController);
router.post("/logout", logoutController);
router.get("/verify-token", authMiddleware, verifyTokenController);

// ─── Admin Profile Routes ─────────────────────────────────
router.get("/admin/profile", authMiddleware, getAdminController);
router.put("/admin/profile", authMiddleware, updateAdminController);

// ─── Brand Routes ─────────────────────────────────────────
router.post("/admin/phone/brand", authMiddleware, addNewBrands);
router.get("/admin/phone/brand/:id", authMiddleware, getBrandById);
router.get("/admin/phone/getbrand", authMiddleware, getAllBrands);
router.put("/admin/phone/brand/:id", authMiddleware, updateBrand);
router.delete("/admin/phone/brand/:id", authMiddleware, deleteBrand);

// ─── Model Routes ─────────────────────────────────────────
router.post("/admin/model", authMiddleware, addBrandModel);
router.get("/admin/allModels", authMiddleware, findAllData);
router.get("/admin/model/:id", authMiddleware, getBrandModelById);
router.put("/admin/model/:id", authMiddleware, updateModel);
router.delete("/admin/model/:id", authMiddleware, deleteModelData);

// ─── Storage Routes ───────────────────────────────────────
router.post("/admin/storage", authMiddleware, addStorage);
router.get("/admin/getAllStorage", authMiddleware, getAllStorage);
router.get("/admin/storage/:id", authMiddleware, findStorageByid);
router.put("/admin/storage/:id", authMiddleware, updateStoreData);
router.delete("/admin/storage/:id", authMiddleware, deleteStorageData);

// ─── Condition Routes ─────────────────────────────────────
router.post("/admin/condition/", authMiddleware, addCondition);
router.get("/admin/getAllCondition", authMiddleware, getAllCondition);
router.get("/admin/condition/:id", authMiddleware, getDataById);
router.put("/admin/condition/:id", authMiddleware, updateCondition);
router.delete("/admin/condition/:id", authMiddleware, deleteCondition);

// ─── Category Routes ──────────────────────────────────────
router.post("/admin/category", authMiddleware, createCategory);
router.get("/admin/categories", authMiddleware, getAllCategories);
router.put("/admin/category/:id", authMiddleware, updateCategory);
router.delete("/admin/category/:id", authMiddleware, deleteCategory);
router.get("/admin/category/:id", authMiddleware, getCategoryById);

// ─── Form Routes ──────────────────────────────────────────
router.post("/public/submit-order", addUserForm);
router.get("/admin/forms", authMiddleware, getAllFormsController);
router.patch(
  "/admin/forms/:id/status",
  authMiddleware,
  updateFormStatusController,
);

// ─── Public Routes ────────────────────────────────────────
router.get("/public/categories", getAllCategories);
router.get("/public/getBrands/:code", getAllBrandByCode);
router.get("/public/getModels/:code", findBrandByCode);
router.get("/public/getStorage/:code", getStorageByCode);
router.post("/public/send-otp", sendOTP);
router.post("/public/verify-otp", verifyOTP);

router.post("/verifyEmail", updateForgotPassword);
router.post("/resetPassword", resetPassword);

export default router;
