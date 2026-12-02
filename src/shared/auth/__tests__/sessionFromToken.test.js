import { userFromStoredToken } from "../sessionFromToken";

function mockToken(payload) {
  const header = btoa(JSON.stringify({ alg: "none" }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

describe("userFromStoredToken", () => {
  it("returns super_admin user for super_admin JWTs", () => {
    const id = "000000000000000000000001";
    const user = userFromStoredToken(mockToken({ id, kind: "super_admin" }));
    expect(user).toEqual({ id, _id: id, role: "super_admin" });
  });

  it("returns null for standard session tokens", () => {
    expect(userFromStoredToken(mockToken({ id: "507f1f77bcf86cd799439011" }))).toBeNull();
  });

  it("returns null when the JWT exp is in the past", () => {
    const id = "000000000000000000000001";
    const exp = Math.floor(Date.now() / 1000) - 60;
    expect(userFromStoredToken(mockToken({ id, kind: "super_admin", exp }))).toBeNull();
  });
});