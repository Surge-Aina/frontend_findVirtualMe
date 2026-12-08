import React from "react";
import { render, screen } from "@testing-library/react";
import { PuckFeatureSectionEditor } from "../PuckFeatureSectionEditor";

jest.mock("@puckeditor/core", () => {
  const React = require("react");
  function Puck({ data, children }) {
    return (
      <div data-testid="puck-root">
        <div data-testid="puck-section-title">{data?.content?.[0]?.props?.title ?? ""}</div>
        {children}
      </div>
    );
  }
  Puck.Fields = () => null;
  Puck.Preview = () => null;
  return { Puck };
});

const puckConfig = { components: {} };

const baseSection = {
  _id: "sec-services-1",
  type: "services",
  data: {
    sectionTitle: "Our services",
    items: [{ title: "Consulting", description: "Strategy" }],
  },
};

describe("PuckFeatureSectionEditor", () => {
  it("remounts Puck so parent section updates appear in the rendered editor", () => {
    const onPersistSection = jest.fn();
    const { rerender } = render(
      <PuckFeatureSectionEditor
        section={baseSection}
        template="agent"
        puckConfig={puckConfig}
        onPersistSection={onPersistSection}
      />
    );

    expect(screen.getByTestId("puck-section-title")).toHaveTextContent("Our services");

    const updatedSection = {
      ...baseSection,
      data: {
        ...baseSection.data,
        sectionTitle: "Updated after reload",
      },
    };

    rerender(
      <PuckFeatureSectionEditor
        section={updatedSection}
        template="agent"
        puckConfig={puckConfig}
        onPersistSection={onPersistSection}
      />
    );

    expect(screen.getByTestId("puck-section-title")).toHaveTextContent("Updated after reload");
  });
});