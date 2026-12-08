import React from "react";
import { render, screen } from "@testing-library/react";
import { PuckFeatureSectionEditor } from "../PuckFeatureSectionEditor";

let lastPuckProps = null;

jest.mock("@puckeditor/core", () => {
  const React = require("react");
  function Puck(props) {
    lastPuckProps = props;
    const { data, children } = props;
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

const puckConfig = {
  components: {
    Services: {
      label: "Services",
      fields: { title: { type: "text" } },
      metadata: { blockType: "services" },
    },
  },
};

const baseSection = {
  _id: "sec-services-1",
  type: "services",
  data: {
    sectionTitle: "Our services",
    items: [{ title: "Consulting", description: "Strategy" }],
  },
};

describe("PuckFeatureSectionEditor", () => {
  beforeEach(() => {
    lastPuckProps = null;
  });

  it("selects the section component so Puck Fields and Preview can render", () => {
    render(
      <PuckFeatureSectionEditor
        section={baseSection}
        template="agent"
        puckConfig={puckConfig}
        onPersistSection={jest.fn()}
      />
    );
    expect(lastPuckProps?.ui).toEqual({ itemSelector: { index: 0 } });
    expect(lastPuckProps?.config?.components?.Services).toBeTruthy();
    const RootRender = lastPuckProps?.config?.root?.render;
    expect(typeof RootRender).toBe("function");
    const preview = RootRender({ children: <div data-testid="puck-preview-child">Preview</div> });
    const { getByTestId } = render(preview);
    expect(getByTestId("puck-preview-child")).toBeInTheDocument();
  });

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