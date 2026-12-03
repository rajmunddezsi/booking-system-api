import type { Request, Response } from "express";
import {
  findRoomById,
  listRooms,
  createRoom as createRoomService,
  updateRoom as updateRoomService,
  deleteRoom as deleteRoomService,
} from "./rooms.service.js";
import { createRoomSchema, updateRoomSchema } from "./rooms.schema.js";

type RoomParams = {
  id: string;
};

export function getAllRooms(_req: Request, res: Response) {
  res.status(200).json({
    data: listRooms(),
  });
}

export function getRoomById(req: Request<RoomParams>, res: Response) {
  const roomId = req.params.id;
  const foundRoom = findRoomById(roomId);

  if (!foundRoom) {
    return res.status(404).json({
      error: {
        code: "ROOM_NOT_FOUND",
        message: "Room not found",
      },
    });
  }

  res.status(200).json({
    data: foundRoom,
  });
}

export function createRoom(req: Request, res: Response) {
  const validatedFields = createRoomSchema.safeParse(req.body);

  if (!validatedFields.success) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid room data",
      },
    });
  }

  const newRoom = createRoomService(validatedFields.data);

  res.status(201).json({
    data: newRoom,
  });
}

export function updateRoom(req: Request<RoomParams>, res: Response) {
  const roomId = req.params.id;
  const validatedFields = updateRoomSchema.safeParse(req.body);

  if (!validatedFields.success) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid room fields",
      },
    });
  }

  const updatedRoom = updateRoomService(roomId, validatedFields.data);

  if (!updatedRoom) {
    return res.status(404).json({
      error: {
        code: "ROOM_NOT_FOUND",
        message: "Room not found",
      },
    });
  }

  return res.status(200).json({
    data: updatedRoom,
  });
}

export function deleteRoom(req: Request<RoomParams>, res: Response) {
  const roomId = req.params.id;
  const roomDeleteSuccess = deleteRoomService(roomId);

  if (!roomDeleteSuccess) {
    return res.status(404).json({
      error: {
        code: "ROOM_NOT_FOUND",
        message: "Room not found",
      },
    });
  }

  res.status(204).end();
}
