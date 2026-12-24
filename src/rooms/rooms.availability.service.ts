import type { BookingRepository } from "../bookings/bookings.repository.interface.js";
import { AppError } from "../errors/app-error.js";
import type { RoomRepository } from "./rooms.repository.interface.js";
import { type RoomAvailabilityQuery } from "./rooms.schema.js";
import type { Room } from "./rooms.store.js";

export class RoomAvailabilityService {
  constructor(
    private readonly roomRepository: Pick<RoomRepository, "findAll">,
    private readonly bookingRepository: Pick<
      BookingRepository,
      "findOccupiedRoomIds"
    >,
  ) {}

  listAvailableRooms(input: RoomAvailabilityQuery): Room[] {
    const { startAt, endAt } = input;

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    const startTime = startDate.getTime();
    const endTime = endDate.getTime();

    if (
      Number.isNaN(startTime) ||
      Number.isNaN(endTime) ||
      startTime >= endTime
    ) {
      throw new AppError(
        400,
        "INVALID_AVAILABILITY_INTERVAL",
        "Invalid availability interval",
      );
    }

    const occupiedRoomIds = new Set(
      this.bookingRepository.findOccupiedRoomIds(startDate, endDate),
    );

    return this.roomRepository
      .findAll()
      .filter((room) => !occupiedRoomIds.has(room.id));
  }
}
