import React from "react";
import { render, screen } from "@testing-library/react";
import FaqBlock from "../FaqBlock";
import { isComponentFaqEnabled } from "../../componentFaqFlag";

jest.mock("../../componentFaqFlag", () => ({
  isComponentFaqEnabled: jest.fn(),
}));

describe("FaqBlock", () => {
  beforeEach(() => {
    isComponentFaqEnabled.mockReset();
  });

  it("renders existing agent faq content as static cards when FAQ flag is off", () => {
    isComponentFaqEnabled.mockReturnValue(false);
    render(
      <FaqBlock
        template="agent"
        sectionTitle="FAQ"
        items={[{ question: "Pricing?", answer: "It depends." }]}
      />
    );
    expect(screen.getByRole("heading", { name: /^faq$/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /pricing\?/i })).toBeInTheDocument();
    expect(screen.getByText(/it depends/i)).toBeInTheDocument();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("renders default placeholder when items empty and flag is off", () => {
    isComponentFaqEnabled.mockReturnValue(false);
    render(<FaqBlock template="agent" items={[]} />);
    expect(
      screen.getByRole("heading", { name: /add a common question/i })
    ).toBeInTheDocument();
  });

  it("renders accessible details accordion when FAQ flag is on", () => {
    isComponentFaqEnabled.mockReturnValue(true);
    render(
      <FaqBlock
        template="healthcare"
        sectionTitle="Help"
        items={[
          { question: "Hours?", answer: "Nine to five at example.test." },
        ]}
      />
    );
    expect(document.querySelector("details")).toBeInTheDocument();
    expect(screen.getByText(/hours\?/i)).toBeInTheDocument();
    expect(screen.getByText(/nine to five/i)).toBeInTheDocument();
  });
});