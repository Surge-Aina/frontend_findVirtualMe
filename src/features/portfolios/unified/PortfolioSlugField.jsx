import { useEffect, useId, useState } from "react";
import {
  normalizePortfolioSlugInput,
  portfolioSlugPublicUrl,
  sanitizePortfolioSlugTyping,
  validatePortfolioSlug,
} from "./portfolioSlugField";

export function PortfolioSlugField({ value, onChange, disabled, externalError = "" }) {
  const inputId = useId();
  const helpId = `${inputId}-help`;
  const errorId = `${inputId}-error`;
  const [draft, setDraft] = useState(value || "");

  useEffect(() => {
    setDraft(value || "");
  }, [value]);

  const normalized = normalizePortfolioSlugInput(draft);
  const validation = validatePortfolioSlug(normalized);
  const fieldError = externalError || (!validation.valid && normalized ? validation.message : "");
  const previewUrl = validation.valid ? portfolioSlugPublicUrl(validation.normalized) : null;

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-sm border border-gray-200 dark:border-neutral-700 p-4 space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-gray-900 dark:text-neutral-100">
        Public address
      </label>
      <p id={helpId} className="text-xs text-gray-500 dark:text-neutral-400 leading-relaxed">
        Visitors reach your live site at your address on findvirtual.me (for example{" "}
        <span className="font-mono text-gray-600 dark:text-neutral-300">your-name.findvirtual.me</span>
        ).
      </p>
      <div className="flex items-center gap-2">
        <input
          id={inputId}
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? `${helpId} ${errorId}` : helpId}
          className="w-full px-3 py-2 border border-gray-300 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100 rounded-lg text-sm font-mono"
          value={draft}
          onChange={(event) => {
            const next = sanitizePortfolioSlugTyping(event.target.value);
            setDraft(next);
            onChange(next);
          }}
          onBlur={() => {
            const next = normalizePortfolioSlugInput(draft);
            setDraft(next);
            onChange(next);
          }}
          placeholder="my-business"
        />
      </div>
      {previewUrl ? (
        <p className="text-xs text-gray-600 dark:text-neutral-300">
          Live URL:{" "}
          <a
            href={previewUrl}
            className="font-mono text-blue-700 dark:text-blue-300 underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {previewUrl.replace(/^https?:\/\//, "")}
          </a>
        </p>
      ) : null}
      {fieldError ? (
        <p id={errorId} role="alert" className="text-xs text-red-600 dark:text-red-400">
          {fieldError}
        </p>
      ) : null}
    </div>
  );
}