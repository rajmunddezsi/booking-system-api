import express from "express";

import roomsRouter from "./rooms/rooms.router.js";
import bookingRouter from "./bookings/bookings.router.js";
import { errorHandler } from "./middleware/error-handler.js";

const app = express();

app.use(express.json());

app.use("/api/rooms", roomsRouter);
app.use("/api/bookings", bookingRouter);

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "booking-api",
  });
});

app.use(errorHandler);

export default app;
