import { createBookingSchema } from "./bookings.schema.js";
import { AppError } from "../errors/app-error.js";
import { bookingService } from "./bookings.service.instance.js";

import type { Request, Response } from "express";

export function getAllBookings(_req: Request, res: Response) {
  const bookings = bookingService.listBookings();

  res.status(200).json({
    data: bookings,
  });
}

export function getBookingById(req: Request<{ id: string }>, res: Response) {
  const bookingId = req.params.id;
  const existingBooking = bookingService.requireBookingById(bookingId);

  res.status(200).json({
    data: existingBooking,
  });
}

export function createBooking(req: Request, res: Response) {
  const validatedFields = createBookingSchema.safeParse(req.body);

  if (!validatedFields.success) {
    throw new AppError(400, "VALIDATION_ERROR", "Validation error");
  }

  const newBooking = bookingService.createBooking(validatedFields.data);

  res.status(201).json({
    data: newBooking,
  });
}

export function cancelBooking(req: Request<{ id: string }>, res: Response) {
  const bookingId = req.params.id;
  const cancelledBooking = bookingService.cancelBooking(bookingId);

  res.status(200).json({ data: cancelledBooking });
}
