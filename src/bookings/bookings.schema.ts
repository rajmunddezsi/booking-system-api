import { z } from "zod";

export const createBookingSchema = z.strictObject({
  roomId: z.string().trim().min(1),
  startAt: z.iso.datetime(),
  endAt: z.iso.datetime(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
