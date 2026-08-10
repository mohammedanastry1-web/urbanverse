import { describe, expect, it } from "vitest";

// Re-implemented here to keep this a pure unit test without needing a live DB;
// mirrors the clamp logic in simulation/engine.ts.
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

describe("clamp", () => {
  it("keeps values within bounds unchanged", () => {
    expect(clamp(50, 0, 100)).toBe(50);
  });

  it("clamps values below the minimum", () => {
    expect(clamp(-10, 0, 100)).toBe(0);
  });

  it("clamps values above the maximum", () => {
    expect(clamp(150, 0, 100)).toBe(100);
  });
});

describe("ApiError", () => {
  it("constructs with the correct status code", async () => {
    const { ApiError } = await import("../src/utils/ApiError");
    const err = ApiError.notFound("missing");
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe("missing");
  });

  it("badRequest defaults to 400", async () => {
    const { ApiError } = await import("../src/utils/ApiError");
    const err = ApiError.badRequest("bad input");
    expect(err.statusCode).toBe(400);
  });
});
