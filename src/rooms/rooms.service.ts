import { rooms, type Room, type RoomBodyType } from "./rooms.store.js";
import { randomUUID } from "node:crypto";

export function listRooms(): Room[] {
  return rooms;
}

export function findRoomById(id: string): Room | undefined {
  return rooms.find((room) => room.id === id);
}

export function createRoom(input: RoomBodyType): Room {
  const newRoom = {
    id: `room-${randomUUID()}`,
    name: input.name,
    capacity: input.capacity,
  };

  rooms.push(newRoom);

  return newRoom;
}

export function updateRoom(
  id: string,
  input: Partial<RoomBodyType>,
): Room | undefined {
  const foundRoom = findRoomById(id);

  if (!foundRoom) {
    return undefined;
  }

  if (input.name !== undefined) {
    foundRoom.name = input.name;
  }

  if (input.capacity !== undefined) {
    foundRoom.capacity = input.capacity;
  }

  return foundRoom;
}

export function deleteRoom(id: string): boolean {
  const roomIndex = rooms.findIndex((room) => room.id === id);

  if (roomIndex === -1) {
    return false;
  }

  rooms.splice(roomIndex, 1);

  return true;
}
