import React from "react";
import { render, screen } from "@testing-library/react";
import { PortfolioViewProvider } from "../../context/PortfolioViewContext";
import SummaryBlock from "../SummaryBlock";
import ContactBlock from "../ContactBlock";

function countMailtos(container) {
  return container.querySelectorAll('a[href^="mailto:"]').length;
}

function renderPair({ summaryEmail, contactEmail }) {
  const portfolio = {
    _id: "p1",
    template: "agent",
    sections: [
      {
        type: "summary",
        data: { name: "Biz", title: "Owner", email: summaryEmail },
      },
      {
        type: "contact",
        data: { email: contactEmail, phone: "", location: "" },
      },
    ],
    socialLinks: {},
  };

  const utils = render(
    <PortfolioViewProvider portfolio={portfolio}>
      <>
        <SummaryBlock template="agent" name="Biz" title="Owner" email={summaryEmail} />
        <ContactBlock template="projectManager" email={contactEmail} phone="" location="" />
      </>
    </PortfolioViewProvider>
  );

  return { ...utils, portfolio };
}

describe("summary + contact email mailto links", () => {
  it("renders exactly one mailto when emails are equal", () => {
    const { container } = renderPair({
      summaryEmail: "hello@bakery.test",
      contactEmail: "hello@bakery.test",
    });
    expect(countMailtos(container)).toBe(1);
    expect(screen.getByRole("link", { name: /hello@bakery\.test/i })).toHaveAttribute(
      "href",
      "mailto:hello@bakery.test"
    );
  });

  it("renders exactly one mailto when only summary has email", () => {
    const { container } = renderPair({
      summaryEmail: "summary-only@bakery.test",
      contactEmail: "",
    });
    expect(countMailtos(container)).toBe(1);
    expect(screen.getByRole("link", { name: /summary-only@bakery\.test/i })).toBeInTheDocument();
  });

  it("renders exactly one mailto when only contact has email", () => {
    const { container } = renderPair({
      summaryEmail: "",
      contactEmail: "contact-only@bakery.test",
    });
    expect(countMailtos(container)).toBe(1);
    expect(screen.getByRole("link", { name: /contact-only@bakery\.test/i })).toBeInTheDocument();
  });

  it("renders two mailtos when summary and contact emails differ", () => {
    const { container } = renderPair({
      summaryEmail: "owner@bakery.test",
      contactEmail: "desk@bakery.test",
    });
    expect(countMailtos(container)).toBe(2);
  });
});