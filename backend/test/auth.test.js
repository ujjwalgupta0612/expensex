const request = require("supertest");
const app = require("../app");

describe("Auth API", () => {
  it("should register a new user", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "TestUser",
        email: "testuser@example.com",
        password: "123456"
      });

    if (res.statusCode !== 200 && res.statusCode !== 201) {
      throw new Error("Registration failed");
    }
  });
});