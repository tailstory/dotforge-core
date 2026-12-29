import type { DotforgeDocument } from "./document.js";

const FIELD = /\{\{(?!\s*\}\})([^{}]+)\}\}/g;

/** The fields a label's text uses, once each, in the order they appear. */
export function documentFields(document: DotforgeDocument): string[] {
  const names = document.elements.flatMap(({ text }) =>
    Array.from(text.matchAll(FIELD), (match) => match[1]?.trim() ?? ""),
  );
  return [...new Set(names)];
}

/**
 * Put values in a label's fields. A field with no value stays as it is
 * written.
 */
export function fillDocument<Document extends DotforgeDocument>(
  document: Document,
  values: Readonly<Record<string, string>>,
): Document {
  return {
    ...document,
    elements: document.elements.map((element) => ({
      ...element,
      text: element.text.replace(FIELD, (field, name: string) => {
        const key = name.trim();
        return Object.hasOwn(values, key) ? (values[key] ?? field) : field;
      }),
    })),
  };
}
