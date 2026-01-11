const Room = require("../models/Room");
const Message = require("../models/Message");

// =========================
// DANH SÁCH PHÒNG
// =========================
exports.showRooms = async (req, res) => {
  try {
    if (!req.session?.user) return res.redirect("/auth/login");

    const rooms = await Room.find();
    res.render("rooms", {
      title: "Danh sách phòng",
      rooms,
      user: req.session.user
    });
  } catch (err) {
    console.error("showRooms:", err);
    res.status(500).send("Lỗi server");
  }
};

// =========================
// TẠO PHÒNG
// =========================
exports.createRoom = async (req, res) => {
  try {
    if (!req.session?.user) return res.redirect("/auth/login");

    const { name, maxUsers } = req.body;

    const room = new Room({
      name,
      maxUsers: maxUsers || 10,
      owner: req.session.user._id,
      ownerName: req.session.user.username,
      users: [],
      isOpen: true
    });

    await room.save();
    res.redirect("/rooms");
  } catch (err) {
    console.error("createRoom:", err);
    res.status(500).send("Không thể tạo phòng");
  }
};

// =========================
// VÀO PHÒNG + LOAD CHAT
// =========================
exports.joinRoom = async (req, res) => {
  try {
    if (!req.session?.user) return res.redirect("/auth/login");

    const roomId = req.params.id;
    const room = await Room.findById(roomId);
    if (!room || !room.isOpen) return res.send("Phòng không tồn tại hoặc đã đóng");
    if (room.users.length >= room.maxUsers) return res.send("Phòng đã đầy");

    if (!room.users.includes(req.session.user._id)) {
      room.users.push(req.session.user._id);
      await room.save();
    }

    const messages = await Message.find({ roomId }).sort({ createdAt: 1 });

    res.render("chat", {
      title: room.name,
      roomId,
      user: req.session.user,
      messages
    });
  } catch (err) {
    console.error("joinRoom:", err);
    res.status(500).send("Không thể vào phòng");
  }
};

// =========================
// MỞ / ĐÓNG
// =========================
exports.toggleRoom = async (req, res) => {
  try {
    if (!req.session?.user) return res.redirect("/auth/login");

    const room = await Room.findById(req.params.id);
    if (!room) return res.redirect("/rooms");

    if (room.owner.toString() !== req.session.user._id.toString())
      return res.send("Bạn không có quyền");

    room.isOpen = !room.isOpen;
    await room.save();
    res.redirect("/rooms");
  } catch (err) {
    console.error("toggleRoom:", err);
    res.status(500).send("Lỗi server");
  }
};

// =========================
// XÓA PHÒNG
// =========================
exports.deleteRoom = async (req, res) => {
  try {
    if (!req.session?.user) return res.redirect("/auth/login");

    const room = await Room.findById(req.params.id);
    if (!room) return res.redirect("/rooms");

    if (room.owner.toString() !== req.session.user._id.toString())
      return res.send("Bạn không có quyền xóa");

    await Room.findByIdAndDelete(req.params.id);
    res.redirect("/rooms");
  } catch (err) {
    console.error("deleteRoom:", err);
    res.status(500).send("Không thể xóa phòng");
  }
};
