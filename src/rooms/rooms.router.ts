import express from "express";
import {
  createRoom,
  deleteRoom,
  getAllRooms,
  getAvailableRooms,
  getRoomById,
  updateRoom,
} from "./rooms.controller.js";

const router = express.Router();

router.get("/", getAllRooms);
router.get("/availability", getAvailableRooms);
router.get("/:id", getRoomById);

router.post("/", createRoom);
router.patch("/:id", updateRoom);
router.delete("/:id", deleteRoom);

export default router;
