import React, { useState } from "react";
import { act, render } from "@testing-library/react";

jest.mock("react", () => {
  const actual = jest.requireActual("react");
  const { PuckFeatureSectionEditor } = jest.requireActual(
    "../featureComponents/PuckFeatureSectionEditor"
  );
  return {
    ...actual,
    lazy: () => PuckFeatureSectionEditor,
  };
});

jest.mock("@/shared/config/puckFlushOnClose", () => ({
  isPuckFlushOnCloseEnabled: jest.fn(),
}));

let lastPuckProps = null;

jest.mock("@puckeditor/core", () => {
  const React = require("react");
  function Puck(props) {
    lastPuckProps = props;
    return (
      <div data-testid="puck-root">
        <div data-testid="puck-section-title">{props.data?.content?.[0]?.props?.title ?? ""}</div>
      </div>
    );
  }
  Puck.Fields = () => null;
  Puck.Preview = () => null;
  return { Puck };
});

const { isPuckFlushOnCloseEnabled } = require("@/shared/config/puckFlushOnClose");
const { SectionEditor } = require("../PortfolioEditor");

const puckEditorConfig = {
  components: {
    Services: {
      label: "Services",
      fields: { title: { type: "text" } },
      metadata: { blockType: "services" },
    },
  },
};

const sectionA = {
  _id: "sec-a",
  type: "services",
  data: { sectionTitle: "Services A", items: [] },
};

const sectionB = {
  _id: "sec-b",
  type: "services",
  data: { sectionTitle: "Services B", items: [] },
};

function editTitle(title) {
  const edited = {
    ...lastPuckProps.data,
    content: [
      {
        type: "Services",
        props: {
          id: lastPuckProps.data.content[0].props.id,
          title,
          items: [],
        },
      },
    ],
  };
  lastPuckProps.onChange(edited);
}

function SectionEditorHarness({
  initialSection,
  persistDisabled = false,
  onPersistFeatureSection,
}) {
  const [section, setSection] = useState(initialSection);
  const [disabled, setDisabled] = useState(persistDisabled);
  return (
    <>
      <button type="button" data-testid="go-b" onClick={() => setSection(sectionB)}>
        B
      </button>
      <button type="button" data-testid="disable" onClick={() => setDisabled(true)}>
        off
      </button>
      <button type="button" data-testid="enable" onClick={() => setDisabled(false)}>
        on
      </button>
      <SectionEditor
        section={section}
        template="agent"
        onDataChange={() => {}}
        portfolioSections={[sectionA, sectionB]}
        featureComponentsActive
        puckEditorConfig={puckEditorConfig}
        onPersistFeatureSection={onPersistFeatureSection}
        persistFeatureSectionDisabled={disabled}
      />
    </>
  );
}

describe("SectionEditor puck persist parity", () => {
  beforeEach(() => {
    lastPuckProps = null;
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe("flag OFF (main debounce semantics)", () => {
    beforeEach(() => {
      isPuckFlushOnCloseEnabled.mockReturnValue(false);
    });

    it("saves pending edit to section A after switching to B within debounce", () => {
      jest.useFakeTimers();
      const saved = [];
      const { getByTestId } = render(
        <SectionEditorHarness
          initialSection={sectionA}
          onPersistFeatureSection={(sectionId, payload) => saved.push({ sectionId, payload })}
        />
      );
      act(() => {
        editTitle("Edit on A");
      });
      act(() => {
        getByTestId("go-b").click();
      });
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(saved).toEqual([
        { sectionId: "sec-a", payload: expect.objectContaining({ sectionTitle: "Edit on A" }) },
      ]);
    });

    it("still saves when persist is disabled after the edit (values captured at edit time)", () => {
      jest.useFakeTimers();
      const saved = [];
      const { getByTestId } = render(
        <SectionEditorHarness
          initialSection={sectionA}
          onPersistFeatureSection={(sectionId, payload) => saved.push({ sectionId, payload })}
        />
      );
      act(() => {
        editTitle("Should still save");
      });
      act(() => {
        getByTestId("disable").click();
      });
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(saved).toHaveLength(1);
      expect(saved[0].sectionId).toBe("sec-a");
    });

    it("does not save when persist starts disabled and is enabled before the timer fires", () => {
      jest.useFakeTimers();
      const saved = [];
      const { getByTestId } = render(
        <SectionEditorHarness
          initialSection={sectionA}
          persistDisabled
          onPersistFeatureSection={(sectionId, payload) => saved.push({ sectionId, payload })}
        />
      );
      act(() => {
        editTitle("Started disabled");
      });
      act(() => {
        getByTestId("enable").click();
      });
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(saved).toHaveLength(0);
    });
  });

  describe("flag ON", () => {
    beforeEach(() => {
      isPuckFlushOnCloseEnabled.mockReturnValue(true);
    });

    it("flushes section A edit when switching to B before debounce", () => {
      jest.useFakeTimers();
      const saved = [];
      const { getByTestId } = render(
        <SectionEditorHarness
          initialSection={sectionA}
          onPersistFeatureSection={(sectionId, payload) => saved.push({ sectionId, payload })}
        />
      );
      act(() => {
        editTitle("Flush A");
      });
      act(() => {
        getByTestId("go-b").click();
      });
      expect(saved).toEqual([
        { sectionId: "sec-a", payload: expect.objectContaining({ sectionTitle: "Flush A" }) },
      ]);
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(saved).toHaveLength(1);
    });
  });
});