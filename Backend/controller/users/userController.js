import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { userModel } from "../../models/userModels/userModelSchema.js";

// ─── In-memory OTP Store (use Redis in production) ───────
const otpStore = new Map();

// ─── Signup Controller ────────────────────────────────────
const signupController = async (req, res) => {
  try {
    console.log(req.body);
    const { name, phone, email, password, city, address } = req.body;

    if (!name || !phone || !email || !password || !city || !address) {
      return res.status(400).json({
        status: "Failed",
        message: "Please enter all the fields",
      });
    }

    // Block signup if an admin already exists
    const existingAdmin = await userModel.findOne();
    if (existingAdmin) {
      return res.status(403).json({
        status: "Failed",
        message: "Admin already exists. Signup is disabled.",
      });
    }

    const saltNumber = 10;
    const hasPassword = await bcrypt.hash(password, saltNumber);

    const newUser = await userModel.create({
      name,
      email,
      phone,
      password: hasPassword,
      city,
      address,
    });

    return res.status(201).json({
      status: "Success",
      message: "Admin registered successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Signup Error",
    });
  }
};

// ─── Login Controller ─────────────────────────────────────
const userLoginController = async (req, res) => {
  try {
    console.log(req.body);
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email & password required" });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "User Does Not Found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const accessToken = jwt.sign(
      { email: user.email, userId: user._id },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRE },
    );

    const refreshToken = jwt.sign(
      { email: user.email, userId: user._id },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: process.env.REFRESH_TOKEN_EXPIRE },
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      status: "Success",
      message: "Login Successful",
      accessToken,
      user: {
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── Forgot Password Controller (old — can keep or remove) ─
const forgotPasswordController = async (req, res) => {
  try {
    const { emailOrPhone, newPassword, checkOnly } = req.body;
    console.log(req.body);
    if (!emailOrPhone) {
      return res
        .status(400)
        .json({ status: "Failed", message: "Email or phone required" });
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailOrPhone);
    const isPhone = /^[6-9]\d{9}$/.test(emailOrPhone);
    if (!isEmail && !isPhone) {
      return res
        .status(400)
        .json({ status: "Failed", message: "Invalid email or phone" });
    }

    const query = isEmail ? { email: emailOrPhone } : { phone: emailOrPhone };
    const user = await userModel.findOne(query);

    if (!user) {
      return res.status(404).json({
        status: "Failed",
        message: "No account found with this email or phone",
      });
    }

    if (checkOnly) {
      return res
        .status(200)
        .json({ status: "Success", message: "Account found" });
    }

    if (!newPassword) {
      return res
        .status(400)
        .json({ status: "Failed", message: "New password is required" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await userModel.findByIdAndUpdate(user._id, { password: hashedPassword });

    return res
      .status(200)
      .json({ status: "Success", message: "Password updated successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── Refresh Token Controller ─────────────────────────────
const refreshTokenController = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token not found" });
    }

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    const newAccessToken = jwt.sign(
      { email: decoded.email, userId: decoded.userId },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRE },
    );

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000,
    });

    res.status(200).json({
      status: "Success",
      message: "Token refreshed",
      accessToken: newAccessToken,
    });
  } catch (err) {
    console.log(err);
    res.status(401).json({ message: "Invalid refresh token" });
  }
};

// ─── Logout Controller ────────────────────────────────────
const logoutController = async (req, res) => {
  try {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ message: "Logout error" });
  }
};

// ─── Verify Token Controller ──────────────────────────────
const verifyTokenController = async (req, res) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ valid: false, message: "No token" });
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    res.status(200).json({ valid: true, user: decoded });
  } catch (err) {
    res.status(401).json({ valid: false, message: "Invalid token" });
  }
};

// ─── Get Admin Controller ─────────────────────────────────
const getAdminController = async (req, res) => {
  try {
    const admin = await userModel.findOne().select("-password");
    if (!admin) {
      return res
        .status(404)
        .json({ status: "Failed", message: "Admin not found" });
    }
    return res.status(200).json({ status: "Success", data: admin });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── Update Admin Controller ──────────────────────────────
const updateAdminController = async (req, res) => {
  try {
    const { name, phone, email, city, address, password, newPassword } =
      req.body;

    const admin = await userModel.findOne();
    if (!admin) {
      return res
        .status(404)
        .json({ status: "Failed", message: "Admin not found" });
    }

    if (newPassword) {
      if (!password) {
        return res.status(400).json({
          status: "Failed",
          message: "Current password required to set new password",
        });
      }
      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) {
        return res
          .status(401)
          .json({ status: "Failed", message: "Current password is incorrect" });
      }
      admin.password = await bcrypt.hash(newPassword, 10);
    }

    if (name) admin.name = name;
    if (phone) admin.phone = phone;
    if (email) admin.email = email;
    if (city) admin.city = city;
    if (address) admin.address = address;

    await admin.save();

    const { password: _, ...adminData } = admin.toObject();
    return res.status(200).json({
      status: "Success",
      message: "Profile updated successfully",
      data: adminData,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

const updateForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // validation
    if (!email) {
      return res.json({
        status: "Failed",
        message: "Enter the Email",
      });
    }

    // check user
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({
        status: "Failed",
        message: "Email does not exist",
      });
    }
    return res.json({
      status: "Success",
      message: "Email Exist",
    });
  } catch (error) {
    console.log(error);
    res.json({
      status: "Failed",
      message: "Server error",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, password } = req.body;

    // check required fields
    if (!email || !password) {
      return res.json({
        status: "Error",
        message: "Email and Password are required",
      });
    }

    // find user
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({
        status: "Error",
        message: "User not found",
      });
    }

    // hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // update password
    user.password = hashedPassword;
    await user.save();

    return res.json({
      status: "Success",
      message: "Password updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.json({
      status: "Error",
      message: "Server error",
    });
  }
};

export {
  userLoginController,
  signupController,
  refreshTokenController,
  logoutController,
  verifyTokenController,
  forgotPasswordController,
  getAdminController,
  updateAdminController,
  updateForgotPassword,
  resetPassword,
};
