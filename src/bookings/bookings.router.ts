import express from "express";
import {
  createBooking,
  getAllBookings,
  getBookingById,
  cancelBooking,
} from "./bookings.controller.js";

const router = express.Router();

router.get("/", getAllBookings);
router.get("/:id", getBookingById);
router.post("/", createBooking);
router.post("/:id/cancel", cancelBooking);

export default router;
