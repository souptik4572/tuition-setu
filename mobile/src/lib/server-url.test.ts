import { describe, expect, it } from "vitest";
import { serverUrl } from "./server-url";

describe("serverUrl", () => {
  it("fills in what a teacher leaves out at home", () => {
    expect(serverUrl(" 192.168.1.5 ")).toBe("http://192.168.1.5:3000");
    expect(serverUrl("http://192.168.1.5:3000/")).toBe("http://192.168.1.5:3000");
    expect(serverUrl("10.0.2.2:3100")).toBe("http://10.0.2.2:3100");
    expect(serverUrl("Mitas-MacBook.local")).toBe("http://mitas-macbook.local:3000");
  });
  it("never uses plain HTTP outside the home network", () => {
    expect(serverUrl("http://example.com")).toBeNull();
    expect(serverUrl("http://8.8.8.8:3000")).toBeNull();
    expect(serverUrl("http://192.168.1.5.evil.com")).toBeNull();
    expect(serverUrl("setu.example.com")).toBe("https://setu.example.com");
  });
  it("refuses what isn't an address", () => {
    for (const typed of ["", "my laptop", "192.168.1.5/login", "javascript:alert(1)", "laptop", "a@192.168.1.5"]) expect(serverUrl(typed)).toBeNull();
  });
});
