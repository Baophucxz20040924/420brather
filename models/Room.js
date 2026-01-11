const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  name: String,
  maxUsers: Number,
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  ownerName: String,
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],
  isOpen: Boolean
});

module.exports = mongoose.model("Room", roomSchema);
