import React from "react";
import { render } from "@testing-library/react";
import { PuckFeatureSectionEditor } from "../PuckFeatureSectionEditor";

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

const puckConfig = {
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

describe("puck flush on close", () => {
  beforeEach(() => {
    lastPuckProps = null;
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe("flag OFF", () => {
    beforeEach(() => {
      isPuckFlushOnCloseEnabled.mockReturnValue(false);
    });

    it("does not persist when unmounting before debounce elapses", () => {
      jest.useFakeTimers();
      const onPersistSection = jest.fn();
      const { unmount } = render(
        <PuckFeatureSectionEditor
          section={sectionA}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={onPersistSection}
        />
      );
      editTitle("Pending title");
      unmount();
      jest.advanceTimersByTime(500);
      expect(onPersistSection).not.toHaveBeenCalled();
    });
  });

  describe("flag ON", () => {
    beforeEach(() => {
      isPuckFlushOnCloseEnabled.mockReturnValue(true);
    });

    it("persists once when unmounting before debounce elapses", () => {
      jest.useFakeTimers();
      const onPersistSection = jest.fn();
      const { unmount } = render(
        <PuckFeatureSectionEditor
          section={sectionA}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={onPersistSection}
        />
      );
      editTitle("Flush on close");
      unmount();
      expect(onPersistSection).toHaveBeenCalledTimes(1);
      expect(onPersistSection.mock.calls[0][0].sectionTitle).toBe("Flush on close");
      jest.advanceTimersByTime(500);
      expect(onPersistSection).toHaveBeenCalledTimes(1);
    });

    it("flushes pending edit only to the original section when switching sections", () => {
      jest.useFakeTimers();
      const persistA = jest.fn();
      const persistB = jest.fn();
      const { rerender } = render(
        <PuckFeatureSectionEditor
          section={sectionA}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={persistA}
        />
      );
      editTitle("Save on A");
      rerender(
        <PuckFeatureSectionEditor
          section={sectionB}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={persistB}
        />
      );
      expect(persistA).toHaveBeenCalledTimes(1);
      expect(persistA.mock.calls[0][0].sectionTitle).toBe("Save on A");
      expect(persistB).not.toHaveBeenCalled();
    });

    it("does not flush after discard before the timer fires", () => {
      jest.useFakeTimers();
      const onPersistSection = jest.fn();
      const { rerender } = render(
        <PuckFeatureSectionEditor
          section={sectionA}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={onPersistSection}
          editorDiscardEpoch={0}
        />
      );
      editTitle("Discarded edit");
      rerender(
        <PuckFeatureSectionEditor
          section={sectionA}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={onPersistSection}
          editorDiscardEpoch={1}
        />
      );
      jest.advanceTimersByTime(500);
      expect(onPersistSection).not.toHaveBeenCalled();
    });

    it("does not persist when discard happens within debounce with a changing callback", () => {
      jest.useFakeTimers();
      const persist = jest.fn();
      let callback = () => persist("v1");
      const { rerender } = render(
        <PuckFeatureSectionEditor
          section={sectionA}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={callback}
          editorDiscardEpoch={0}
        />
      );
      editTitle("Gone on discard");
      callback = () => persist("v2");
      rerender(
        <PuckFeatureSectionEditor
          section={sectionA}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={callback}
          editorDiscardEpoch={1}
        />
      );
      jest.advanceTimersByTime(500);
      expect(persist).not.toHaveBeenCalled();
    });

    it("does not flush on parent rerender with a new inline callback before debounce", () => {
      jest.useFakeTimers();
      const persist = jest.fn();
      let epoch = 0;
      const { rerender } = render(
        <PuckFeatureSectionEditor
          section={sectionA}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={() => persist(epoch)}
          editorDiscardEpoch={0}
        />
      );
      editTitle("Still pending");
      epoch += 1;
      rerender(
        <PuckFeatureSectionEditor
          section={sectionA}
          template="agent"
          puckConfig={puckConfig}
          onPersistSection={() => persist(epoch)}
          editorDiscardEpoch={0}
        />
      );
      jest.advanceTimersByTime(200);
      expect(persist).not.toHaveBeenCalled();
      jest.advanceTimersByTime(300);
      expect(persist).toHaveBeenCalledTimes(1);
      expect(persist).toHaveBeenCalledWith(1);
    });
  });
});