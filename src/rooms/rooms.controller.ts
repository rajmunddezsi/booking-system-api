import {
  createRoomSchema,
  roomAvailabilityQuerySchema,
  updateRoomSchema,
} from "./rooms.schema.js";
import { roomService } from "./rooms.service.instance.js";
import { AppError } from "../errors/app-error.js";

import type { Request, Response } from "express";
import { roomAvailabilityService } from "./rooms.availability.service.instance.js";

type RoomParams = {
  id: string;
};

export function getAllRooms(_req: Request, res: Response) {
  res.status(200).json({
    data: roomService.listRooms(),
  });
}

export function getRoomById(req: Request<RoomParams>, res: Response) {
  const roomId = req.params.id;
  const foundRoom = roomService.requireRoomById(roomId);

  res.status(200).json({
    data: foundRoom,
  });
}

export function createRoom(req: Request, res: Response) {
  const validatedFields = createRoomSchema.safeParse(req.body);

  if (!validatedFields.success) {
    throw new AppError(400, "VALIDATION_ERROR", "Invalid room fields");
  }

  const newRoom = roomService.createRoom(validatedFields.data);

  res.status(201).json({
    data: newRoom,
  });
}

export function updateRoom(req: Request<RoomParams>, res: Response) {
  const roomId = req.params.id;
  const validatedFields = updateRoomSchema.safeParse(req.body);

  if (!validatedFields.success) {
    throw new AppError(400, "VALIDATION_ERROR", "Invalid room fields");
  }

  const updatedRoom = roomService.updateRoom(roomId, validatedFields.data);

  res.status(200).json({
    data: updatedRoom,
  });
}

export function deleteRoom(req: Request<RoomParams>, res: Response) {
  const roomId = req.params.id;
  roomService.deleteRoom(roomId);

  res.status(204).end();
}

export function getAvailableRooms(req: Request, res: Response) {
  const validatedQuery = roomAvailabilityQuerySchema.safeParse(req.query);

  if (!validatedQuery.success) {
    throw new AppError(400, "VALIDATION_ERROR", "Invalid availability query");
  }

  const availableRooms = roomAvailabilityService.listAvailableRooms(
    validatedQuery.data,
  );

  res.status(200).json({
    data: availableRooms,
  });
}
