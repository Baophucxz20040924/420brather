const express = require("express");
const router = express.Router();
const roomController = require("../controllers/roomController");

router.get("/", roomController.showRooms);
router.post("/create", roomController.createRoom);
router.get("/:id/chat", roomController.joinRoom);
router.get("/toggle/:id", roomController.toggleRoom);
router.get("/delete/:id", roomController.deleteRoom);

module.exports = router;
