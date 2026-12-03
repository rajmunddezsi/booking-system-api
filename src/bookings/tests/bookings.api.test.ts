import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app.js";
import { bookings } from "../bookings.store.js";

describe("Bookings API", () => {
  beforeEach(() => {
    bookings.length = 0;
  });

  it("should create a new Booking", async () => {
    const response = await request(app).post("/api/bookings").send({
      roomId: "room-101",
      startAt: "2026-12-15T10:00:00Z",
      endAt: "2026-12-15T11:00:00Z",
    });

    expect(response.status).toBe(201);
    expect(response.body.data.status).toBe("ACTIVE");
    expect(bookings).toHaveLength(1);
    expect(bookings[0]).toEqual(response.body.data);
  });

  it("should return 400 when roomId is missing", async () => {
    const response = await request(app).post("/api/bookings").send({
      startAt: "2026-12-15T10:00:00Z",
      endAt: "2026-12-15T11:00:00Z",
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(bookings).toHaveLength(0);
  });

  it("should cancel an active booking", async () => {
    const createdBookingResponse = await request(app)
      .post("/api/bookings")
      .send({
        roomId: "room-101",
        startAt: "2026-12-15T10:00:00Z",
        endAt: "2026-12-15T11:00:00Z",
      });

    expect(createdBookingResponse.status).toBe(201);

    const bookingId = createdBookingResponse.body.data.id;
    const cancelledBookingResponse = await request(app).post(
      `/api/bookings/${bookingId}/cancel`,
    );

    expect(cancelledBookingResponse.status).toBe(200);
    expect(cancelledBookingResponse.body.data.status).toBe("CANCELLED");

    const existingBookingResponse = await request(app).get(
      `/api/bookings/${bookingId}`,
    );

    expect(existingBookingResponse.status).toBe(200);
    expect(existingBookingResponse.body.data.status).toBe("CANCELLED");
  });

  it("should return 409 when booking is already cancelled", async () => {
    const createdBookingResponse = await request(app)
      .post("/api/bookings")
      .send({
        roomId: "room-101",
        startAt: "2026-12-15T10:00:00Z",
        endAt: "2026-12-15T11:00:00Z",
      });

    expect(createdBookingResponse.status).toBe(201);

    const bookingId = createdBookingResponse.body.data.id;
    const cancelledBookingResponse = await request(app).post(
      `/api/bookings/${bookingId}/cancel`,
    );
    const cancelledBookingAgainResponse = await request(app).post(
      `/api/bookings/${bookingId}/cancel`,
    );

    expect(cancelledBookingResponse.status).toBe(200);
    expect(cancelledBookingResponse.body.data.status).toBe("CANCELLED");
    expect(cancelledBookingAgainResponse.status).toBe(409);
    expect(cancelledBookingAgainResponse.body.error.code).toBe(
      "BOOKING_ALREADY_CANCELLED",
    );

    const existingBookingResponse = await request(app).get(
      `/api/bookings/${bookingId}`,
    );

    expect(existingBookingResponse.status).toBe(200);
    expect(existingBookingResponse.body.data.status).toBe("CANCELLED");
  });

  it("should return 404 when booking does not exist", async () => {
    const cancelledBookingResponse = await request(app).post(
      `/api/bookings/unknown-booking/cancel`,
    );

    expect(cancelledBookingResponse.status).toBe(404);
    expect(cancelledBookingResponse.body.error.code).toBe("BOOKING_NOT_FOUND");
  });
});
