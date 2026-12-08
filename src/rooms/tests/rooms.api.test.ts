import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app.js";
import { rooms, type Room } from "../rooms.store.js";

const seedRooms: Room[] = structuredClone(rooms);

describe("Rooms API", () => {
  beforeEach(() => {
    rooms.splice(0, rooms.length, ...structuredClone(seedRooms));
  });

  describe("GET /api/rooms", () => {
    it("should return all rooms", async () => {
      const response = await request(app).get("/api/rooms");

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(seedRooms);
    });
  });

  describe("GET /api/rooms/:id", () => {
    it("should return the room by id", async () => {
      const response = await request(app).get("/api/rooms/room-101");

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual({
        id: "room-101",
        name: "Conference Room",
        capacity: 8,
      });
    });

    it("should return 404 when room does not exist", async () => {
      const response = await request(app).get("/api/rooms/unknown-room");

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("ROOM_NOT_FOUND");
    });
  });

  describe("POST /api/rooms", () => {
    it("should create a new room", async () => {
      const response = await request(app).post("/api/rooms").send({
        name: "Focus Room",
        capacity: 2,
      });

      expect(response.status).toBe(201);
      expect(response.body.data.id).toMatch(/^room-/);
      expect(response.body.data.name).toBe("Focus Room");
      expect(response.body.data.capacity).toBe(2);
      expect(rooms).toHaveLength(4);
      expect(rooms).toContainEqual(response.body.data);
    });

    it("should return 400 when name is missing", async () => {
      const response = await request(app).post("/api/rooms").send({
        capacity: 2,
      });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      expect(rooms).toHaveLength(3);
    });

    it("should return 400 when name is only whitespace", async () => {
      const response = await request(app).post("/api/rooms").send({
        name: "   ",
        capacity: 2,
      });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      expect(rooms).toHaveLength(3);
    });

    it.each([0, -1, 2.5, "4"])(
      "should return 400 when capacity is %s",
      async (capacity) => {
        const response = await request(app).post("/api/rooms").send({
          name: "Focus Room",
          capacity,
        });

        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
        expect(rooms).toHaveLength(3);
      },
    );

    it("should return 400 when an unknown field is sent", async () => {
      const response = await request(app).post("/api/rooms").send({
        name: "Focus Room",
        capacity: 2,
        floor: 3,
      });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      expect(rooms).toHaveLength(3);
    });
  });

  describe("PATCH /api/rooms/:id", () => {
    it("should partially update a room", async () => {
      const response = await request(app)
        .patch("/api/rooms/room-102")
        .send({ capacity: 6 });

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual({
        id: "room-102",
        name: "Meeting Room",
        capacity: 6,
      });

      const existingRoomResponse = await request(app).get("/api/rooms/room-102");

      expect(existingRoomResponse.status).toBe(200);
      expect(existingRoomResponse.body.data.capacity).toBe(6);
    });

    it("should return 400 when body is empty", async () => {
      const response = await request(app).patch("/api/rooms/room-102").send({});

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return 404 when room does not exist", async () => {
      const response = await request(app)
        .patch("/api/rooms/unknown-room")
        .send({ capacity: 6 });

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("ROOM_NOT_FOUND");
    });
  });

  describe("DELETE /api/rooms/:id", () => {
    it("should delete a room", async () => {
      const response = await request(app).delete("/api/rooms/room-103");

      expect(response.status).toBe(204);
      expect(response.body).toEqual({});
      expect(rooms).toHaveLength(2);

      const deletedRoomResponse = await request(app).get("/api/rooms/room-103");

      expect(deletedRoomResponse.status).toBe(404);
      expect(deletedRoomResponse.body.error.code).toBe("ROOM_NOT_FOUND");
    });

    it("should return 404 when room does not exist", async () => {
      const response = await request(app).delete("/api/rooms/unknown-room");

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("ROOM_NOT_FOUND");
    });
  });
});
