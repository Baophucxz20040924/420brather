const User = require("../models/User");
exports.showLogin = (req, res) => {
  res.render("login");
};
exports.showRegister = (req, res) => {
  res.render("register");
};
exports.register = async (req, res) => {
  const { username, password } = req.body;
  const existUser = await User.findOne({ username });
  if (existUser) {
    return res.send("Username đã tồn tại");
  }

  const newUser = new User({
    username,
    password
  });

  await newUser.save();

  res.redirect("/auth/login");
};
exports.login = async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username, password });
  if (!user) {
    return res.send("Sai tài khoản hoặc mật khẩu");
  }

  req.session.user = user;
  res.redirect("/rooms");
};
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/auth/login");
  });
};
