import { InMemoryRoomRepository } from "./rooms.in-memory.repository.js";
import { RoomService } from "./rooms.service.js";
import { rooms } from "./rooms.store.js";

import type { RoomRepository } from "./rooms.repository.interface.js";

export const roomRepository: RoomRepository = new InMemoryRoomRepository(rooms);

export const roomService = new RoomService(roomRepository);
