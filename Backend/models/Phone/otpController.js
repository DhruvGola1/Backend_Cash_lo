router.post("/send-otp", async (req, res) => {
  const { phone } = req.body;

  if (!phone) return res.status(400).json({ error: "Phone number required" });

  try {
    const result = await sendOtp(phone);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send OTP", detail: err.message });
  }
});

router.post("/verify-otp", (req, res) => {
  const { phone, otp } = req.body;
  const result = verifyOtp(phone, otp);
  res.json(result);
});
