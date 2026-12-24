import { bookingRepository } from "../bookings/bookings.service.instance.js";
import { RoomAvailabilityService } from "./rooms.availability.service.js";
import { roomRepository } from "./rooms.service.instance.js";

export const roomAvailabilityService: RoomAvailabilityService =
  new RoomAvailabilityService(roomRepository, bookingRepository);
