import { BookingService } from "./bookings.service.js";
import { InMemoryBookingRepository } from "./bookings.in-memory.repository.js";
import { bookings } from "./bookings.store.js";
import { roomService } from "../rooms/rooms.service.instance.js";

export const bookingRepository = new InMemoryBookingRepository(bookings);

export const bookingService = new BookingService(
  bookingRepository,
  (id) => roomService.findRoomById(id) !== undefined,
);
