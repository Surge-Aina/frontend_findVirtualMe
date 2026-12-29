import { isPuckFlushOnCloseEnabled } from "../puckFlushOnClose";

describe("puckFlushOnClose flag", () => {
  it("is false unless VITE_PUCK_FLUSH_ON_CLOSE_ENABLED is exactly true", () => {
    expect(isPuckFlushOnCloseEnabled({})).toBe(false);
    expect(isPuckFlushOnCloseEnabled({ VITE_PUCK_FLUSH_ON_CLOSE_ENABLED: "TRUE" })).toBe(false);
    expect(isPuckFlushOnCloseEnabled({ VITE_PUCK_FLUSH_ON_CLOSE_ENABLED: "true" })).toBe(true);
  });
});