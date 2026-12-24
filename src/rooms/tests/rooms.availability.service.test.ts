import { describe, expect, it, vi } from "vitest";
import type { Room } from "../rooms.store.js";
import { RoomAvailabilityService } from "../rooms.availability.service.js";
import type { RoomRepository } from "../rooms.repository.interface.js";
import type { BookingRepository } from "../../bookings/bookings.repository.interface.js";

const rooms: Room[] = [
  { id: "room-101", name: "Room A", capacity: 8 },
  { id: "room-102", name: "Room B", capacity: 4 },
  { id: "room-103", name: "Room C", capacity: 16 },
];

describe("RoomAvailabilityService", () => {
  describe("listAvailableRooms", () => {
    it("should return only available rooms", () => {
      const roomRepositoryMock = {
        findAll: vi.fn<RoomRepository["findAll"]>(),
      };

      const bookingRepositoryMock = {
        findOccupiedRoomIds: vi.fn<BookingRepository["findOccupiedRoomIds"]>(),
      };

      roomRepositoryMock.findAll.mockReturnValue(rooms);

      bookingRepositoryMock.findOccupiedRoomIds.mockReturnValue([
        "room-101",
        "room-103",
      ]);

      const service = new RoomAvailabilityService(
        roomRepositoryMock,
        bookingRepositoryMock,
      );

      const input = {
        startAt: "2026-12-15T10:00:00Z",
        endAt: "2026-12-15T11:00:00Z",
      };

      const availableRooms = service.listAvailableRooms(input);

      expect(availableRooms).toEqual([
        { id: "room-102", name: "Room B", capacity: 4 },
      ]);

      expect(roomRepositoryMock.findAll).toHaveBeenCalledOnce();

      expect(bookingRepositoryMock.findOccupiedRoomIds).toHaveBeenCalledOnce();

      expect(bookingRepositoryMock.findOccupiedRoomIds).toHaveBeenCalledWith(
        new Date(input.startAt),
        new Date(input.endAt),
      );
    });

    it("should not query repositories when the interval is invalid", () => {
      const roomRepositoryMock = {
        findAll: vi.fn<RoomRepository["findAll"]>(),
      };

      const bookingRepositoryMock = {
        findOccupiedRoomIds: vi.fn<BookingRepository["findOccupiedRoomIds"]>(),
      };

      const service = new RoomAvailabilityService(
        roomRepositoryMock,
        bookingRepositoryMock,
      );

      const input = {
        startAt: "2026-12-15T12:00:00Z",
        endAt: "2026-12-15T11:00:00Z",
      };

      expect(() => service.listAvailableRooms(input)).toThrow(
        expect.objectContaining({
          statusCode: 400,
          code: "INVALID_AVAILABILITY_INTERVAL",
          message: "Invalid availability interval",
        }),
      );

      expect(bookingRepositoryMock.findOccupiedRoomIds).not.toHaveBeenCalled();
      expect(roomRepositoryMock.findAll).not.toHaveBeenCalled();
    });

    it("should return all rooms when none are occupied", () => {
      const roomRepositoryMock = {
        findAll: vi.fn<RoomRepository["findAll"]>(),
      };

      const bookingRepositoryMock = {
        findOccupiedRoomIds: vi.fn<BookingRepository["findOccupiedRoomIds"]>(),
      };

      roomRepositoryMock.findAll.mockReturnValue(rooms);
      bookingRepositoryMock.findOccupiedRoomIds.mockReturnValue([]);

      const service = new RoomAvailabilityService(
        roomRepositoryMock,
        bookingRepositoryMock,
      );

      const availableRooms = service.listAvailableRooms({
        startAt: "2026-12-15T10:00:00Z",
        endAt: "2026-12-15T11:00:00Z",
      });

      expect(availableRooms).toEqual(rooms);
    });

    it("should return an empty array when every room is occupied", () => {
      const roomRepositoryMock = {
        findAll: vi.fn<RoomRepository["findAll"]>(),
      };

      const bookingRepositoryMock = {
        findOccupiedRoomIds: vi.fn<BookingRepository["findOccupiedRoomIds"]>(),
      };

      roomRepositoryMock.findAll.mockReturnValue(rooms);
      bookingRepositoryMock.findOccupiedRoomIds.mockReturnValue([
        "room-101",
        "room-102",
        "room-103",
      ]);

      const service = new RoomAvailabilityService(
        roomRepositoryMock,
        bookingRepositoryMock,
      );

      const availableRooms = service.listAvailableRooms({
        startAt: "2026-12-15T10:00:00Z",
        endAt: "2026-12-15T11:00:00Z",
      });

      expect(availableRooms).toEqual([]);
    });

    it.each([
      {
        description: "startAt is equal to endAt",
        startAt: "2026-12-15T10:00:00Z",
        endAt: "2026-12-15T10:00:00Z",
      },
      {
        description: "startAt is not a valid date",
        startAt: "not-a-date",
        endAt: "2026-12-15T11:00:00Z",
      },
      {
        description: "endAt is not a valid date",
        startAt: "2026-12-15T10:00:00Z",
        endAt: "not-a-date",
      },
    ])(
      "should reject the interval when $description",
      ({ startAt, endAt }) => {
        const roomRepositoryMock = {
          findAll: vi.fn<RoomRepository["findAll"]>(),
        };

        const bookingRepositoryMock = {
          findOccupiedRoomIds: vi.fn<BookingRepository["findOccupiedRoomIds"]>(),
        };

        const service = new RoomAvailabilityService(
          roomRepositoryMock,
          bookingRepositoryMock,
        );

        expect(() => service.listAvailableRooms({ startAt, endAt })).toThrow(
          expect.objectContaining({
            statusCode: 400,
            code: "INVALID_AVAILABILITY_INTERVAL",
            message: "Invalid availability interval",
          }),
        );

        expect(
          bookingRepositoryMock.findOccupiedRoomIds,
        ).not.toHaveBeenCalled();
        expect(roomRepositoryMock.findAll).not.toHaveBeenCalled();
      },
    );
  });
});
