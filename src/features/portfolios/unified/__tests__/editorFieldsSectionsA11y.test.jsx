import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  FieldEditor,
  HeroDestinationSelect,
  JsonEditor,
  JsonPreview,
} from "../PortfolioEditorFields";
import { SkillsEditor, EducationEditor, CaseStudyEditor } from "../portfolioSectionEditors";
import { SectionsStructurePanel } from "../SectionsStructurePanel";
import { isEditorFieldsSectionsA11yEnabled } from "@/shared/config/editorFieldsSectionsA11y";

jest.mock("@/shared/config/editorFieldsSectionsA11y", () => ({
  isEditorFieldsSectionsA11yEnabled: jest.fn(),
}));

jest.mock("@/shared/context/ThemeContext", () => ({
  useTheme: () => ({ theme: "light", setTheme: () => {}, toggleTheme: () => {} }),
}));

const monacoOptionsRef = { current: null };

jest.mock("@monaco-editor/react", () => {
  const React = require("react");
  return {
    __esModule: true,
    default: function MockMonacoEditor({ value, onChange, onMount, options }) {
      monacoOptionsRef.current = options;
      const blurRef = React.useRef(null);
      React.useEffect(() => {
        if (onMount) {
          onMount({
            onDidBlurEditorText: (cb) => {
              blurRef.current = cb;
            },
          });
        }
      }, [onMount]);
      return (
        <textarea
          data-testid="json-monaco"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onBlur={() => blurRef.current?.()}
          aria-label={options?.ariaLabel}
        />
      );
    },
  };
});

const panelDefaults = {
  sections: [
    { _id: "s1", type: "hero", visible: true },
    { _id: "s2", type: "contact", visible: true },
  ],
  activeIdx: 0,
  onActivateSection: jest.fn(),
  handleMoveSection: jest.fn(),
  handleSectionVisibilityChange: jest.fn(),
  addableBlocks: [{ type: "faq", label: "FAQ" }],
  addingSectionType: "faq",
  setAddingSectionType: jest.fn(),
  handleAddSection: jest.fn(),
  addingSection: false,
  saveDisabled: false,
};

describe("editorFieldsSectionsA11y config", () => {
  it("is false unless VITE_EDITOR_FIELDS_SECTIONS_A11Y_ENABLED is exactly true", () => {
    const { isEditorFieldsSectionsA11yEnabled: realFn } = jest.requireActual(
      "@/shared/config/editorFieldsSectionsA11y"
    );
    expect(realFn({})).toBe(false);
    expect(realFn({ VITE_EDITOR_FIELDS_SECTIONS_A11Y_ENABLED: "TRUE" })).toBe(false);
    expect(realFn({ VITE_EDITOR_FIELDS_SECTIONS_A11Y_ENABLED: "true" })).toBe(true);
  });
});

describe("editor fields and sections a11y", () => {
  afterEach(() => {
    isEditorFieldsSectionsA11yEnabled.mockReset();
    monacoOptionsRef.current = null;
  });

  it("flag off: FieldEditor label is not wired with htmlFor", () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(false);
    render(<FieldEditor label="Name" value="A" onChange={jest.fn()} />);
    expect(screen.getByText("Name")).not.toHaveAttribute("for");
    expect(screen.getByDisplayValue("A")).not.toHaveAttribute("id");
  });

  it("flag on: FieldEditor associates label with control", () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(true);
    render(<FieldEditor label="Name" value="A" onChange={jest.fn()} />);
    expect(screen.getByLabelText("Name")).toHaveValue("A");
  });

  it("flag on: HeroDestinationSelect custom URL input keeps an accessible name", () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(true);
    render(
      <HeroDestinationSelect
        label="CTA destination"
        value="https://www.example.test"
        onChange={jest.fn()}
        defaultAnchor="#contact"
      />
    );
    expect(screen.getByLabelText("CTA destination (custom)")).toBeInTheDocument();
  });

  it("flag on: JsonPreview passes Monaco ariaLabel", () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(true);
    render(<JsonPreview value='{"x":1}' />);
    expect(monacoOptionsRef.current?.ariaLabel).toBe("JSON preview");
    expect(screen.getByLabelText("JSON preview")).toBeInTheDocument();
  });

  it("flag on: duplicate section types get distinct move and visibility names", () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(true);
    const duplicateSections = [
      { _id: "a", type: "services", visible: true },
      { _id: "b", type: "services", visible: true },
    ];
    render(<SectionsStructurePanel {...panelDefaults} sections={duplicateSections} />);
    expect(screen.getByRole("button", { name: /move services section 1 up/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /move services section 2 up/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/show services section 1 on portfolio when saved/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/show services section 2 on portfolio when saved/i)).toBeInTheDocument();
  });

  it("flag on: HeroDestinationSelect wires help text with aria-describedby", () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(true);
    render(
      <HeroDestinationSelect
        label="CTA destination"
        value="#contact"
        onChange={jest.fn()}
        helpText="Pick a section or custom link."
      />
    );
    const select = screen.getByLabelText("CTA destination");
    const help = screen.getByText("Pick a section or custom link.");
    expect(select.getAttribute("aria-describedby")).toBe(help.id);
  });

  it("flag on: JsonEditor error uses role alert and Monaco ariaLabel", () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(true);
    render(<JsonEditor data={{ ok: true }} onChange={jest.fn()} />);
    expect(monacoOptionsRef.current?.ariaLabel).toBe("JSON section data");
    const ta = screen.getByTestId("json-monaco");
    fireEvent.change(ta, { target: { value: "{bad" } });
    fireEvent.blur(ta);
    expect(screen.getByRole("alert")).toHaveTextContent(/invalid json/i);
  });

  it("flag on: list editors associate labels with inputs", () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(true);
    const views = [
      <SkillsEditor key="skills" data={{ items: ["React"] }} onChange={jest.fn()} />,
      <EducationEditor
        key="edu"
        data={{ items: [{ school: "U", degrees: ["B.S."], awards: ["Dean"] }] }}
        onChange={jest.fn()}
      />,
      <CaseStudyEditor key="case" data={{ metrics: ["+10%"], tools: ["Figma"] }} onChange={jest.fn()} />,
    ];
    for (const view of views) {
      const { unmount } = render(view);
      if (view.key === "skills") {
        expect(screen.getByLabelText("Skill 1")).toHaveValue("React");
      } else if (view.key === "edu") {
        expect(screen.getByLabelText(/degrees \(one per line\)/i)).toHaveValue("B.S.");
        expect(screen.getByLabelText(/awards \(one per line\)/i)).toHaveValue("Dean");
      } else {
        expect(screen.getByLabelText(/metrics \(one per line\)/i)).toHaveValue("+10%");
        expect(screen.getByLabelText(/tools \(one per line\)/i)).toHaveValue("Figma");
      }
      unmount();
    }
  });

  it("flag on: SectionsStructurePanel names controls and announces moves", async () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    const handleMoveSection = jest.fn();
    render(
      <SectionsStructurePanel {...panelDefaults} handleMoveSection={handleMoveSection} activeIdx={1} />
    );

    expect(screen.getByLabelText("Section to add")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /move contact up/i })).toBeInTheDocument();
    const contactRowButton = screen
      .getAllByRole("button")
      .find((btn) => btn.getAttribute("aria-current") === "true");
    expect(contactRowButton).toHaveTextContent("Contact");

    await user.click(screen.getByRole("button", { name: /move contact up/i }));
    expect(handleMoveSection).toHaveBeenCalledWith(1, -1);
    expect(screen.getByText("Contact moved up.")).toBeInTheDocument();
  });

  it("flag off: SectionsStructurePanel keeps legacy move control titles", () => {
    isEditorFieldsSectionsA11yEnabled.mockReturnValue(false);
    render(<SectionsStructurePanel {...panelDefaults} />);
    expect(screen.getAllByTitle("Move up").length).toBeGreaterThan(0);
    expect(screen.queryByLabelText("Section to add")).not.toBeInTheDocument();
  });
});