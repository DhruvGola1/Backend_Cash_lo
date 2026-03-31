import twilio from "twilio";
import crypto from "crypto";
import { userOTPDetails } from "../../models/userOtpSchema.js";
// import { userModelNumber } from "../../models/userModelSchema.js";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN,
);

// ─── Send OTP ───────────────────────────────────────────
const sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res
        .status(400)
        .json({ success: false, message: "Phone number is required" });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await userOTPDetails.findOneAndUpdate(
      { phone },
      { phone, otp, otpExpiresAt, isVerified: false },
      { upsert: true, new: true },
    );

    // ✅ Add +91 if not already present (Twilio needs E.164 format)
    const formattedPhone = phone.startsWith("+") ? phone : `+91${phone}`;

    await client.messages.create({
      body: `Your OTP is: ${otp}. Valid for 5 minutes. Do not share it with anyone.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedPhone,
    });

    // ✅ Return otp in dev mode so frontend alert works
    const response = { success: true, message: "OTP sent successfully" };
    if (process.env.NODE_ENV === "development") {
      response.otp = otp; // frontend shows alert with OTP
    }

    res.status(200).json(response);
  } catch (err) {
    console.error("sendOTP error:", err.message);
    res.status(500).json({
      success: false,
      message: "Failed to send OTP",
      error: err.message,
    });
  }
};

// ─── Verify OTP ──────────────────────────────────────────
const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res
        .status(400)
        .json({ success: false, message: "Phone and OTP are required" });
    }

    const user = await userOTPDetails.findOne({ phone });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Phone number not found" });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    if (new Date() > user.otpExpiresAt) {
      return res
        .status(400)
        .json({ success: false, message: "OTP has expired" });
    }

    // Mark user as verified & clear OTP
    user.otp = null;
    user.otpExpiresAt = null;
    user.isVerified = true;
    await user.save();

    res
      .status(200)
      .json({ success: true, message: "OTP verified successfully" });
  } catch (err) {
    console.error("verifyOTP error:", err.message);
    res.status(500).json({
      success: false,
      message: "Failed to verify OTP",
      error: err.message,
    });
  }
};

export { verifyOTP, sendOTP };
