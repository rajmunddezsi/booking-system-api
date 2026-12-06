import { describe, expect, it, beforeEach } from "vitest";
import { FakeRoomsRepository } from "./fakes/fake-rooms.repository.js";
import { RoomService } from "../rooms.service.js";

import type { RoomRepository } from "../rooms.repository.interface.js";
import type { Room, RoomBodyType } from "../rooms.store.js";

let repository: RoomRepository;
let roomService: RoomService;
const initialRooms: Room[] = [
  { id: "room-101", name: "Room A", capacity: 8 },
  { id: "room-102", name: "Room B", capacity: 4 },
  { id: "room-103", name: "Room C", capacity: 16 },
];

describe("RoomService", () => {
  beforeEach(() => {
    repository = new FakeRoomsRepository(initialRooms);
    roomService = new RoomService(repository);
  });

  describe("listRooms", () => {
    it("should return all rooms", () => {
      expect(roomService.listRooms()).toEqual(initialRooms);
    });
  });

  describe("findRoomById", () => {
    it("should return the requested room", () => {
      const foundRoom = roomService.findRoomById("room-101");

      expect(foundRoom?.id).toBe("room-101");
    });

    it("should return undefined when the room does not exist", () => {
      const notExistRoom = roomService.findRoomById("room-unknown");
      expect(notExistRoom).toBeUndefined();
    });
  });

  describe("requireRoomById", () => {
    it("should return the requested room", () => {
      const requestedRoom = roomService.requireRoomById("room-101");

      expect(requestedRoom.id).toBe("room-101");
    });

    it("should throw NotFoundError when the room does not exist", () => {
      expect(() => roomService.requireRoomById("room-unknown")).toThrow(
        expect.objectContaining({
          statusCode: 404,
          code: "ROOM_NOT_FOUND",
        }),
      );
    });
  });

  describe("createRoom", () => {
    it("should create a room with a generated id", () => {
      const room: RoomBodyType = {
        name: "Test room",
        capacity: 99,
      };

      const newRoom = roomService.createRoom(room);

      expect(newRoom.name).toBe("Test room");
      expect(newRoom.capacity).toBe(99);
      expect(newRoom.id).toMatch(
        /^room-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
      expect(repository.findById(newRoom.id)).toEqual(newRoom);
      expect(roomService.listRooms()).toHaveLength(4);
    });
  });

  describe("updateRoom", () => {
    it("should update only the provided field", () => {
      const updatedRoom = roomService.updateRoom("room-101", { capacity: 200 });

      expect(updatedRoom.capacity).toBe(200);
      expect(updatedRoom.name).toBe("Room A");
      expect(updatedRoom.id).toBe("room-101");
      expect(repository.findById("room-101")).toEqual(updatedRoom);
    });

    it("should update both name and capacity", () => {
      const updatedRoom = roomService.updateRoom("room-101", {
        name: "Room updated",
        capacity: 200,
      });

      expect(updatedRoom.capacity).toBe(200);
      expect(updatedRoom.name).toBe("Room updated");
      expect(updatedRoom.id).toBe("room-101");
      expect(repository.findById("room-101")).toEqual(updatedRoom);
    });

    it("should throw NotFoundError when the room does not exist", () => {
      expect(() =>
        roomService.updateRoom("room-unknown", {
          name: "Test room",
          capacity: 100,
        }),
      ).toThrow(
        expect.objectContaining({
          code: "ROOM_NOT_FOUND",
          message: "Room not found",
          statusCode: 404,
        }),
      );

      expect(roomService.listRooms()).toEqual(initialRooms);
    });
  });

  describe("deleteRoom", () => {
    it("should delete an existing room", () => {
      roomService.deleteRoom("room-101");

      expect(roomService.listRooms()).toHaveLength(2);
      expect(roomService.findRoomById("room-101")).toBeUndefined();
    });

    it("should throw NotFoundError when the room does not exist", () => {
      expect(() => roomService.deleteRoom("room-unknown")).toThrow(
        expect.objectContaining({
          code: "ROOM_NOT_FOUND",
          message: "Room not found",
          statusCode: 404,
        }),
      );

      expect(roomService.listRooms()).toHaveLength(3);
      expect(roomService.listRooms()).toEqual(initialRooms);
    });
  });
});
