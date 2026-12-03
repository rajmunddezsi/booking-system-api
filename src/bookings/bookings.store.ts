export type BookingStatus = "ACTIVE" | "CANCELLED";

export type Booking = {
  id: string;
  roomId: string;
  startAt: string;
  endAt: string;
  status: BookingStatus;
};

export const bookings: Booking[] = [
  {
    id: "booking-001",
    roomId: "room-101",
    startAt: "2026-12-01T10:00:00Z",
    endAt: "2026-12-01T11:00:00Z",
    status: "ACTIVE",
  },
  {
    id: "booking-002",
    roomId: "room-103",
    startAt: "2026-12-13T15:30:00Z",
    endAt: "2026-12-13T16:30:00Z",
    status: "ACTIVE",
  },
];
