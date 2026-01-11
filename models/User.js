const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: String,
  password: String,
  balance: {
    type: Number,
    default: 0,
    min: 0
  },
  transactions: [
    {
      type: { type: String, enum: ["deposit", "withdraw", "purchase", "refund"] },
      amount: Number,
      description: String,
      createdAt: { type: Date, default: Date.now }
    }
  ]
});


module.exports = mongoose.model("User", userSchema);
