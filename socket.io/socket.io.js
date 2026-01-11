const User = require("./models/User");

io.on("connection", (socket) => {

  socket.on("joinRoom", ({ roomId, username, userId }) => {
    socket.join(roomId);
    socket.userId = userId;
  });

  socket.on("chatMessage", async (msg) => {
    // ví dụ: mỗi tin nhắn trừ 100đ
    const cost = 100;

    const user = await User.findByIdAndUpdate(
      socket.userId,
      { $inc: { balance: -cost } },
      { new: true }
    );

    // gửi lại số dư mới cho đúng user
    socket.emit("balanceUpdate", user.balance);

    // gửi message cho cả phòng
    io.to([...socket.rooms][1]).emit("chatMessage", {
      username: user.username,
      content: msg
    });
  });

});
