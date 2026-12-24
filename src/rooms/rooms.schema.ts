import { z } from "zod";

export const createRoomSchema = z.strictObject({
  name: z.string().trim().min(1),
  capacity: z.number().int().positive(),
});

export const updateRoomSchema = createRoomSchema
  .exactPartial()
  .refine((schema) => Object.keys(schema).length > 0, {
    message: "At least one field is required",
  });

export const roomAvailabilityQuerySchema = z.strictObject({
  startAt: z.iso.datetime(),
  endAt: z.iso.datetime(),
});

export type RoomAvailabilityQuery = z.infer<typeof roomAvailabilityQuerySchema>;
