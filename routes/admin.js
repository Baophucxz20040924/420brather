const express = require("express");
const router = express.Router();
const User = require("../models/User");

// Trang admin ví
router.get("/wallet", async (req, res) => {
  const users = await User.find();
  res.render("admin-wallet", { users });
});

// Nạp tiền
router.post("/wallet/add", async (req, res) => {
  const { userId, amount } = req.body;

  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { balance: Number(amount) } },
    { new: true }
  );

  // Emit realtime về đúng user đang online
  const io = req.app.get("io");
  io.to(userId.toString()).emit("balanceUpdate", user.balance);

  res.redirect("/admin/wallet");
});

module.exports = router;
