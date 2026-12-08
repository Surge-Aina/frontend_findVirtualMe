import { sectionDataToPuckProps } from "./featureComponentAdapters";

export function buildPuckSectionEditorData(section, puckType, template) {
  return {
    content: [
      {
        type: puckType,
        props: {
          id: section._id,
          ...sectionDataToPuckProps(puckType, section.data || {}, template),
        },
      },
    ],
    root: { props: {} },
    zones: {},
  };
}

/**
 * Sync from parent only after parent data matches the last payload we emitted
 * (or before any local edit). Prevents controlled Puck data from snapping back
 * during array reorders before debounced persist.
 */
export function shouldSyncPuckSectionEditorData(incomingSignature, lastEmittedSignature) {
  if (!lastEmittedSignature) return true;
  return incomingSignature === lastEmittedSignature;
}

export function puckSectionEditorSignature(section, puckType, template) {
  return JSON.stringify(buildPuckSectionEditorData(section, puckType, template));
}

/** Puck Fields/Preview stay empty until a content item is selected in ui state. */
export function puckSectionEditorUiState() {
  return { itemSelector: { index: 0 } };
}

/** Section-only editors must pass children through root render or Preview stays blank. */
export function puckSectionEditorRootConfig() {
  return {
    fields: {},
    render: ({ children }) => children ?? null,
  };
}