const express = require("express");
const session = require("express-session");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const chatController = require("./controllers/chat.controller");

const User = require("./models/User");
const Message = require("./models/Message");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Lưu io để route admin dùng
app.set("io", io);

// ===== CONNECT DB
connectDB();

// ===== BODY PARSER
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ===== STATIC FILES
app.use(express.static(path.join(__dirname, "public")));

// ===== SESSION
app.use(session({
  secret: "phong420",
  resave: false,
  saveUninitialized: false
}));

// ===== VIEW ENGINE
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ===== ROUTES
app.use("/auth", authRoutes);
app.use("/rooms", roomRoutes);
app.use("/admin", require("./routes/admin"));

// ===== CHAT PAGE
app.get("/chat", chatController.renderChat);

// ===== SOCKET.IO
io.on("connection", (socket) => {

  socket.on("joinRoom", ({ roomId, username, userId }) => {
    socket.join(roomId);
    socket.join(userId); // room riêng cho ví
    socket.roomId = roomId;
    socket.userId = userId;
    socket.username = username;
  });

  // ===== CHAT =====
  socket.on("chatMessage", async (msg) => {
    const cost = 0;

    const user = await User.findByIdAndUpdate(
      socket.userId,
      { $inc: { balance: -cost } },
      { new: true }
    );

    const newMsg = await Message.create({
      roomId: socket.roomId,
      userId: socket.userId,
      username: socket.username,
      content: msg
    });

    socket.emit("balanceUpdate", user.balance);

    io.to(socket.roomId).emit("chatMessage", {
      username: newMsg.username,
      content: newMsg.content
    });
  });

  // ===== BLACKJACK: ĐẶT CƯỢC =====
  socket.on("blackjack:bet", async (bet) => {
    const user = await User.findById(socket.userId);

    if (user.balance < bet) {
      socket.emit("blackjack:message", "❌ Không đủ tiền để cược!");
      return;
    }

    // Trừ tiền cược
    user.balance -= bet;
    await user.save();

    socket.currentBet = bet;

    socket.emit("balanceUpdate", user.balance);
    socket.emit("blackjack:start");
  });

  // ===== BLACKJACK: KẾT QUẢ =====
  socket.on("blackjack:result", async ({ bet, result }) => {
    let user = await User.findById(socket.userId);
    let msg = "";

    if (result === "win") {
      const winAmount = bet * 2;
      user.balance += winAmount;
      msg = `🎉 Bạn thắng! Nhận ${winAmount} VNĐ`;
    } 
    else if (result === "draw") {
      user.balance += bet;
      msg = "😐 Hòa! Hoàn lại tiền cược";
    } 
    else {
      msg = "💀 Thua! Mất tiền cược";
    }

    await user.save();

    socket.emit("balanceUpdate", user.balance);
    socket.emit("blackjack:message", msg);
  });

});

// ===== ROOT
app.get("/", (req, res) => {
  res.redirect("/rooms");
});

// ===== START SERVER
server.listen(3000, () => {
  console.log("Server chạy tại http://localhost:3000");
});
