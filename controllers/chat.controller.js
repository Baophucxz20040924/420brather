const Message = require("../models/Message");

exports.renderChat = async (req, res) => {
  try {
    const roomId = req.params.id;        // lấy đúng :id từ route /rooms/:id/chat
    const user = req.session.user;      // user đã login (baophucxz)

    const messages = await Message.find({ roomId }).sort({ createdAt: 1 });

    res.render("chat", {
      roomId,
      user,
      messages
    });
  } catch (err) {
    console.error("Render chat error:", err);
    res.redirect("/rooms");
  }
};

exports.handleSocket = (io) => {
  io.on("connection", (socket) => {

    socket.on("joinRoom", ({ roomId, username, userId }) => {
      socket.join(roomId);

      socket.on("chatMessage", async (msg) => {
        try {
          const message = new Message({
            roomId,
            userId,
            username,
            content: msg
          });

          await message.save();

          io.to(roomId).emit("chatMessage", {
            username,
            content: msg
          });
        } catch (err) {
          console.error("Save message error:", err);
        }
      });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
};
