import { BookingService } from "./bookings.service.js";
import { findRoomById } from "../rooms/rooms.service.js";
import { InMemoryBookingRepository } from "./bookings.in-memory.repository.js";
import { bookings } from "./bookings.store.js";

const bookingRepository = new InMemoryBookingRepository(bookings);

export const bookingService = new BookingService(
  bookingRepository,
  (id) => findRoomById(id) !== undefined,
);
