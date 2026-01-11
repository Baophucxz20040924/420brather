const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.render("chat/index", { title: "Phòng Chat" });
});

module.exports = router;
