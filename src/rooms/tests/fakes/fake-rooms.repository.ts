import type { RoomRepository } from "../../rooms.repository.interface.js";
import type { Room, RoomBodyType } from "../../rooms.store.js";

export class FakeRoomsRepository implements RoomRepository {
  private readonly rooms: Room[];

  constructor(initialRooms: Room[] = []) {
    this.rooms = initialRooms.map((room) => ({ ...room }));
  }

  findAll(): Room[] {
    return this.rooms;
  }

  findById(id: string): Room | undefined {
    return this.rooms.find((room) => room.id === id);
  }

  insert(room: Room): Room {
    this.rooms.push(room);

    return room;
  }

  update(id: string, room: Partial<RoomBodyType>): Room | undefined {
    const existingRoom = this.findById(id);
    const { name, capacity } = room;

    if (existingRoom === undefined) {
      return undefined;
    }

    if (name !== undefined) {
      existingRoom.name = name;
    }

    if (capacity !== undefined) {
      existingRoom.capacity = capacity;
    }

    return existingRoom;
  }

  delete(id: string): boolean {
    const roomIndex = this.rooms.findIndex((room) => room.id === id);

    if (roomIndex === -1) {
      return false;
    }

    this.rooms.splice(roomIndex, 1);

    return true;
  }
}
