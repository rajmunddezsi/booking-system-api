import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "./app.js";

describe("Health API", () => {
  it("should return 200 and service status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      service: "booking-api",
    });
  });
});
