import type { Room, RoomBodyType } from "./rooms.store.js";

export interface RoomRepository {
  findAll: () => Room[];
  findById: (id: string) => Room | undefined;
  insert: (room: Room) => Room;
  update: (id: string, room: Partial<RoomBodyType>) => Room | undefined;
  delete: (id: string) => boolean;
}
