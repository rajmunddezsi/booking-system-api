import { NotFoundError } from "../errors/not-found-error.js";
import { randomUUID } from "node:crypto";

import type { RoomRepository } from "./rooms.repository.interface.js";
import { type Room, type RoomBodyType } from "./rooms.store.js";

export class RoomService {
  constructor(private readonly repository: RoomRepository) {}

  listRooms(): Room[] {
    return this.repository.findAll();
  }

  findRoomById(id: string): Room | undefined {
    return this.repository.findById(id);
  }

  requireRoomById(id: string): Room {
    const room = this.repository.findById(id);

    if (!room) {
      throw new NotFoundError("ROOM_NOT_FOUND", "Room not found");
    }

    return room;
  }

  createRoom(room: RoomBodyType): Room {
    const { name, capacity } = room;

    const newRoom = {
      id: `room-${randomUUID()}`,
      name,
      capacity,
    };

    return this.repository.insert(newRoom);
  }

  updateRoom(id: string, room: Partial<RoomBodyType>): Room {
    const updatedRoom = this.repository.update(id, room);

    if (updatedRoom === undefined) {
      throw new NotFoundError("ROOM_NOT_FOUND", "Room not found");
    }

    return updatedRoom;
  }

  deleteRoom(id: string): void {
    const roomIsDeleted = this.repository.delete(id);

    if (!roomIsDeleted) {
      throw new NotFoundError("ROOM_NOT_FOUND", "Room not found");
    }
  }
}
