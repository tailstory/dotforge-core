import {
  BARCODE_FORMATS,
  type DotforgeDocument,
  type LabelElement,
  TEXT_ALIGNS,
} from "./document.js";

/** The longest side a document can have, in millimetres. */
export const MAX_DIMENSION_MM = 10_000;

/** Thrown for text that is not a Dotforge document. The message says why. */
export class InvalidDocumentError extends Error {
  override name = "InvalidDocumentError";
}

/**
 * Read the contents of a `.dotforge` file. Properties the format does not
 * define are kept.
 */
export function parseDocument(text: string): DotforgeDocument {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new InvalidDocumentError("The file is not JSON.");
  }
  checkDocument(value);
  return value;
}

/** Write a document as the contents of a `.dotforge` file. */
export function serializeDocument(document: DotforgeDocument): string {
  return JSON.stringify(document, null, 2);
}

function checkDocument(value: unknown): asserts value is DotforgeDocument {
  if (!isObject(value)) {
    throw new InvalidDocumentError("The file does not hold a document.");
  }
  for (const side of ["width", "height"]) {
    if (!isPositive(value[side]) || value[side] > MAX_DIMENSION_MM) {
      throw new InvalidDocumentError(
        `${side} must be a number above 0 and up to ${MAX_DIMENSION_MM}.`,
      );
    }
  }
  if (!Array.isArray(value.elements)) {
    throw new InvalidDocumentError("elements must be a list.");
  }
  value.elements.forEach(checkElement);
}

function checkElement(
  value: unknown,
  index: number,
): asserts value is LabelElement {
  const path = `elements[${index}]`;
  if (!isObject(value)) {
    throw new InvalidDocumentError(`${path} must be an object.`);
  }
  if (value.type !== "text" && value.type !== "barcode") {
    throw new InvalidDocumentError(`${path}.type must be "text" or "barcode".`);
  }
  if (typeof value.text !== "string") {
    throw new InvalidDocumentError(`${path}.text must be text.`);
  }
  for (const axis of ["x", "y"]) {
    if (!Number.isFinite(value[axis])) {
      throw new InvalidDocumentError(`${path}.${axis} must be a number.`);
    }
  }
  const sizes = value.type === "text" ? ["fontSize"] : ["barWidth", "height"];
  for (const size of sizes) {
    if (!isPositive(value[size])) {
      throw new InvalidDocumentError(`${path}.${size} must be above 0.`);
    }
  }
  if (value.type === "barcode") {
    checkOneOf(BARCODE_FORMATS, value.format, `${path}.format`);
    return;
  }
  if (value.bold !== undefined && typeof value.bold !== "boolean") {
    throw new InvalidDocumentError(`${path}.bold must be true or false.`);
  }
  if (value.width !== undefined && !isPositive(value.width)) {
    throw new InvalidDocumentError(`${path}.width must be above 0.`);
  }
  if (value.align !== undefined) {
    checkOneOf(TEXT_ALIGNS, value.align, `${path}.align`);
  }
}

function checkOneOf(choices: readonly string[], value: unknown, path: string) {
  if (!choices.some((choice) => choice === value)) {
    throw new InvalidDocumentError(
      `${path} must be one of ${choices.join(", ")}.`,
    );
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** JSON can hold a number too large to represent, which reads as Infinity. */
function isPositive(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}
