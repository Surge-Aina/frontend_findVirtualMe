import { useId, useState } from "react";
import {
  FaGripVertical,
  FaArrowUp,
  FaArrowDown,
  FaPlus,
} from "react-icons/fa";
import { BLOCK_LABELS } from "./portfolioEditorConfig";
import { isEditorFieldsSectionsA11yEnabled } from "@/shared/config/editorFieldsSectionsA11y";

function sectionLabel(section) {
  return BLOCK_LABELS[section.type] || section.type;
}

/** Distinct accessible name when multiple sections share the same type. */
function sectionControlBaseName(section, idx, sections) {
  const label = sectionLabel(section);
  const sameTypeBeforeAndIncluding = sections
    .slice(0, idx + 1)
    .filter((s) => s.type === section.type).length;
  const sameTypeTotal = sections.filter((s) => s.type === section.type).length;
  if (sameTypeTotal > 1) {
    return `${label} section ${sameTypeBeforeAndIncluding}`;
  }
  return label;
}

/** Legacy sections rail (main branch) when VITE_EDITOR_NAVIGATOR_ENABLED is off. */
export function SectionsStructurePanel({
  sections,
  activeIdx,
  onActivateSection,
  handleMoveSection,
  handleSectionVisibilityChange,
  addableBlocks,
  addingSectionType,
  setAddingSectionType,
  handleAddSection,
  addingSection,
  saveDisabled,
}) {
  const fieldsSectionsA11y = isEditorFieldsSectionsA11yEnabled();
  const addSectionSelectId = useId();
  const [moveAnnouncement, setMoveAnnouncement] = useState("");

  const onMoveSection = (idx, direction) => {
    const section = sections[idx];
    handleMoveSection(idx, direction);
    if (fieldsSectionsA11y && section) {
      const name = sectionLabel(section);
      const verb = direction < 0 ? "moved up" : "moved down";
      setMoveAnnouncement(`${name} ${verb}.`);
    }
  };

  const iconHidden = fieldsSectionsA11y ? { "aria-hidden": true } : {};

  return (
    <>
      <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-sm border border-gray-200 dark:border-neutral-700 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-neutral-700">
          <h3 className="font-semibold text-gray-900 dark:text-neutral-100">Sections</h3>
        </div>
        {fieldsSectionsA11y ? (
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {moveAnnouncement}
          </div>
        ) : null}
        <nav className="p-2 space-y-1">
          {sections.map((section, idx) => {
            const label = sectionLabel(section);
            const controlName = sectionControlBaseName(section, idx, sections);
            const isActive = activeIdx === idx;
            return (
              <div
                key={section._id || idx}
                className={`flex items-stretch rounded-lg border border-transparent ${
                  isActive
                    ? "bg-blue-50 dark:bg-blue-950/50 border-blue-100 dark:border-blue-900"
                    : "hover:bg-gray-50 dark:hover:bg-neutral-800/80"
                }`}
              >
                <div className="flex flex-col justify-center px-1.5 gap-1">
                  <button
                    type="button"
                    onClick={() => onMoveSection(idx, -1)}
                    disabled={idx === 0 || saveDisabled}
                    className="text-gray-400 hover:text-gray-700 dark:hover:text-neutral-300 disabled:opacity-30"
                    {...(fieldsSectionsA11y
                      ? { "aria-label": `Move ${controlName} up` }
                      : { title: "Move up" })}
                  >
                    <FaArrowUp className="text-xs" {...iconHidden} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSection(idx, 1)}
                    disabled={idx === sections.length - 1 || saveDisabled}
                    className="text-gray-400 hover:text-gray-700 dark:hover:text-neutral-300 disabled:opacity-30"
                    {...(fieldsSectionsA11y
                      ? { "aria-label": `Move ${controlName} down` }
                      : { title: "Move down" })}
                  >
                    <FaArrowDown className="text-xs" {...iconHidden} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onActivateSection(idx)}
                  className={`flex-1 min-w-0 flex items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors rounded-lg ${
                    isActive
                      ? "text-blue-700 dark:text-blue-400 font-medium"
                      : "text-gray-700 dark:text-neutral-300"
                  }`}
                  {...(fieldsSectionsA11y && isActive ? { "aria-current": true } : {})}
                >
                  <FaGripVertical className="text-gray-400 text-xs shrink-0" {...iconHidden} />
                  <span className="truncate">{label}</span>
                </button>
                <label
                  className="flex items-center px-2 shrink-0 cursor-pointer"
                  {...(fieldsSectionsA11y
                    ? { "aria-label": `Show ${controlName} on portfolio when saved` }
                    : { title: "Show on portfolio when saved" })}
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 dark:border-neutral-600 dark:bg-neutral-800 text-blue-600 focus:ring-blue-500"
                    checked={section.visible !== false}
                    onChange={(e) => {
                      e.stopPropagation();
                      if (section._id) handleSectionVisibilityChange(section._id, e.target.checked);
                    }}
                  />
                </label>
              </div>
            );
          })}
        </nav>
      </div>

      <div className="mt-4 bg-white dark:bg-neutral-900 rounded-xl shadow-sm border border-gray-200 dark:border-neutral-700 p-4 space-y-3">
        <h3 className="font-semibold text-gray-900 dark:text-neutral-100 text-sm">Structure</h3>
        <p className="text-xs text-gray-500 dark:text-neutral-400 leading-relaxed">
          Add a supported block type. Existing section types are hidden from the list to keep
          navigation predictable.
        </p>
        {fieldsSectionsA11y ? (
          <label htmlFor={addSectionSelectId} className={editorAddSectionLabelClass}>
            Section to add
          </label>
        ) : null}
        <select
          value={addingSectionType}
          onChange={(e) => setAddingSectionType(e.target.value)}
          className="w-full rounded-lg border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 px-3 py-2 text-sm text-gray-900 dark:text-neutral-100 shadow-sm [color-scheme:light] dark:[color-scheme:dark] focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          disabled={!addableBlocks.length || saveDisabled}
          {...(fieldsSectionsA11y ? { id: addSectionSelectId } : {})}
        >
          {addableBlocks.length === 0 ? (
            <option value="">All supported blocks are already in use</option>
          ) : (
            addableBlocks.map((block) => (
              <option key={block.type} value={block.type}>
                {block.label || BLOCK_LABELS[block.type] || block.type}
              </option>
            ))
          )}
        </select>
        <button
          type="button"
          onClick={handleAddSection}
          disabled={!addingSectionType || !addableBlocks.length || saveDisabled}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <FaPlus {...iconHidden} /> {addingSection ? "Adding..." : "Add section"}
        </button>
      </div>
    </>
  );
}

const editorAddSectionLabelClass =
  "block text-xs font-medium text-gray-700 dark:text-neutral-300 mb-1";