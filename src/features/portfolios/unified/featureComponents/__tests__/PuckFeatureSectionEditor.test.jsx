import React from "react";
import { render, screen } from "@testing-library/react";
import fs from "fs";
import path from "path";
import { PuckFeatureSectionEditor } from "../PuckFeatureSectionEditor";

const puckEditorSource = fs.readFileSync(
  path.join(__dirname, "../PuckFeatureSectionEditor.jsx"),
  "utf8"
);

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

  it("runs discard remount effect only when editorDiscardEpoch changes", () => {
    expect(puckEditorSource).toMatch(
      /if \(editorDiscardEpoch < 1\) return;[\s\S]*?\}, \[editorDiscardEpoch\]\)/
    );
  });

  it("skips Puck resync when parent echoes the editor debounced services payload after Reset", () => {
    jest.useFakeTimers();
    const onPersistSection = jest.fn();
    const { rerender } = render(
      <PuckFeatureSectionEditor
        section={baseSection}
        template="agent"
        puckConfig={puckConfig}
        onPersistSection={onPersistSection}
        editorDiscardEpoch={1}
      />
    );

    expect(screen.getByTestId("puck-section-title")).toHaveTextContent("Our services");

    const editedProps = {
      ...lastPuckProps.data,
      content: [
        {
          type: "Services",
          props: {
            id: baseSection._id,
            title: "Still typing here",
            items: [{ title: "Consulting", description: "Strategy" }],
          },
        },
      ],
    };
    lastPuckProps.onChange(editedProps);
    jest.advanceTimersByTime(500);

    rerender(
      <PuckFeatureSectionEditor
        section={{
          ...baseSection,
          data: { ...baseSection.data, sectionTitle: "Still typing here" },
        }}
        template="agent"
        puckConfig={puckConfig}
        onPersistSection={onPersistSection}
        editorDiscardEpoch={1}
      />
    );

    expect(screen.getByTestId("puck-section-title")).toHaveTextContent("Still typing here");
    expect(onPersistSection).toHaveBeenCalled();
    jest.useRealTimers();
  });
});