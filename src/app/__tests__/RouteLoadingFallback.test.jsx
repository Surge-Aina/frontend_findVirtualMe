import { render, screen } from "@testing-library/react";
import RouteLoadingFallback from "../RouteLoadingFallback";

describe("RouteLoadingFallback", () => {
  it("exposes an accessible loading status", () => {
    render(<RouteLoadingFallback />);
    expect(screen.getByRole("status", { name: /loading page/i })).toBeInTheDocument();
  });
});