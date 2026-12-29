import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Puck } from "@puckeditor/core";
import "@puckeditor/core/puck.css";
import { puckTypeForBlockType } from "./puckBlockTypeMap";
import { puckPropsToSectionData } from "./featureComponentAdapters";
import {
  buildPuckSectionEditorData,
  puckSectionEditorSignature,
  puckSectionEditorRootConfig,
  puckSectionEditorUiState,
  shouldSyncPuckSectionEditorData,
} from "./puckSectionEditorData";
import { isPuckFlushOnCloseEnabled } from "@/shared/config/puckFlushOnClose";

const PERSIST_DEBOUNCE_MS = 450;

/**
 * Puck Fields + Preview for a single feature section (lazy-loaded).
 */
export function PuckFeatureSectionEditor({
  section,
  template,
  puckConfig,
  onPersistSection,
  persistDisabled = false,
  editorDiscardEpoch = 0,
}) {
  const puckType = puckTypeForBlockType(section.type);
  const timerRef = useRef(null);
  const pendingPersistRef = useRef(null);
  const lastEmittedRef = useRef("");
  const lastSyncedIncomingRef = useRef("");
  const [puckRemountKey, setPuckRemountKey] = useState(0);

  const incomingSignature = useMemo(
    () => (puckType ? puckSectionEditorSignature(section, puckType, template) : ""),
    [section, puckType, template]
  );

  const [editorData, setEditorData] = useState(() =>
    puckType ? buildPuckSectionEditorData(section, puckType, template) : null
  );

  const sectionRef = useRef(section);
  const templateRef = useRef(template);
  const puckTypeRef = useRef(puckType);
  sectionRef.current = section;
  templateRef.current = template;
  puckTypeRef.current = puckType;

  useEffect(() => {
    lastEmittedRef.current = "";
    lastSyncedIncomingRef.current = "";
    pendingPersistRef.current = null;
    setPuckRemountKey(0);
  }, [section._id]);

  useEffect(() => {
    if (editorDiscardEpoch < 1) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    pendingPersistRef.current = null;
    lastEmittedRef.current = "";
    const activePuckType = puckTypeRef.current;
    if (!activePuckType) return;
    const activeSection = sectionRef.current;
    const activeTemplate = templateRef.current;
    const nextData = buildPuckSectionEditorData(activeSection, activePuckType, activeTemplate);
    lastSyncedIncomingRef.current = puckSectionEditorSignature(
      activeSection,
      activePuckType,
      activeTemplate
    );
    setEditorData(nextData);
    setPuckRemountKey((key) => key + 1);
  }, [editorDiscardEpoch]);

  useEffect(() => {
    if (!puckType) return;
    if (!shouldSyncPuckSectionEditorData(incomingSignature, lastEmittedRef.current)) {
      return;
    }
    const echoedLocalEdit =
      lastEmittedRef.current !== "" && incomingSignature === lastEmittedRef.current;
    if (echoedLocalEdit) {
      lastSyncedIncomingRef.current = incomingSignature;
      return;
    }
    const hasPendingPersist = timerRef.current != null;
    const needsRemount =
      !hasPendingPersist &&
      lastSyncedIncomingRef.current !== "" &&
      incomingSignature !== lastSyncedIncomingRef.current;

    if (needsRemount) {
      setPuckRemountKey((key) => key + 1);
    }
    const nextData = buildPuckSectionEditorData(section, puckType, template);
    lastSyncedIncomingRef.current = incomingSignature;
    setEditorData(nextData);
  }, [incomingSignature, puckType, section, template]);

  useEffect(() => {
    if (isPuckFlushOnCloseEnabled()) return undefined;
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isPuckFlushOnCloseEnabled()) return undefined;
    return () => {
      const pending = pendingPersistRef.current;
      if (!pending || pending.persistDisabled) return;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      pending.onPersist(pending.payload);
      pendingPersistRef.current = null;
    };
  }, [section._id]);

  const schedulePersist = useCallback(
    (nextProps) => {
      const payload = puckPropsToSectionData(puckType, nextProps, template, section.data || {});
      const emittedSignature = puckSectionEditorSignature(
        { ...section, data: payload },
        puckType,
        template
      );
      if (emittedSignature === lastEmittedRef.current) return;
      lastEmittedRef.current = emittedSignature;
      if (timerRef.current) clearTimeout(timerRef.current);

      if (isPuckFlushOnCloseEnabled()) {
        const persistAtSchedule = onPersistSection;
        const disabledAtSchedule = persistDisabled;
        pendingPersistRef.current = {
          payload,
          sectionId: section._id,
          onPersist: persistAtSchedule,
          persistDisabled: disabledAtSchedule,
        };
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          pendingPersistRef.current = null;
          if (!disabledAtSchedule) {
            persistAtSchedule(payload);
          }
        }, PERSIST_DEBOUNCE_MS);
        return;
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (!persistDisabled) {
          onPersistSection(payload);
        }
      }, PERSIST_DEBOUNCE_MS);
    },
    [onPersistSection, persistDisabled, puckType, template, section.data, section._id, section]
  );

  const handleChange = useCallback(
    (nextData) => {
      const item = nextData?.content?.[0];
      if (!item?.props) return;
      setEditorData(nextData);
      schedulePersist(item.props);
    },
    [schedulePersist]
  );

  const sectionOnlyPuckConfig = useMemo(() => {
    if (!puckConfig) return null;
    return {
      ...puckConfig,
      root: puckSectionEditorRootConfig(),
    };
  }, [puckConfig]);

  if (!puckType || !sectionOnlyPuckConfig || !editorData) return null;

  return (
    <div className="puck-feature-section-editor rounded-lg border border-gray-200 dark:border-neutral-700 overflow-hidden">
      <Puck
        key={puckRemountKey}
        config={sectionOnlyPuckConfig}
        data={editorData}
        ui={puckSectionEditorUiState()}
        onChange={handleChange}
        permissions={{ drag: false, insert: false, delete: false, duplicate: false }}
      >
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-0 min-h-[320px]">
          <div className="border-b xl:border-b-0 xl:border-r border-gray-200 dark:border-neutral-700 p-4 bg-white dark:bg-neutral-900">
            <p className="text-xs font-medium text-gray-500 dark:text-neutral-400 mb-3">
              Component fields (Puck)
            </p>
            <Puck.Fields wrapFields />
          </div>
          <div className="p-4 bg-gray-50 dark:bg-neutral-950/80">
            <p className="text-xs font-medium text-gray-500 dark:text-neutral-400 mb-3">
              Preview
            </p>
            <Puck.Preview id={section._id} />
          </div>
        </div>
      </Puck>
    </div>
  );
}