/** A label. Sizes and positions are millimetres. */
export interface DotforgeDocument {
  width: number;
  height: number;
  elements: LabelElement[];
  [property: string]: unknown;
}

/** Anything on a label, placed by its top left corner. */
export type LabelElement = TextElement | BarcodeElement;

/** Text. It can hold fields, as `{{Name}}`. */
export interface TextElement {
  type: "text";
  x: number;
  y: number;
  text: string;
  fontSize: number;
  bold?: boolean;
  /**
   * The room the text has. It stays on one line and gets smaller when it does
   * not fit. Without a width, text is as wide as it needs.
   */
  width?: number;
  /** Where the text sits in its width. Left when it does not say. */
  align?: TextAlign;
  [property: string]: unknown;
}

/** The ways text can sit in its width. */
export const TEXT_ALIGNS = ["left", "center", "right"] as const;

export type TextAlign = (typeof TEXT_ALIGNS)[number];

/** The kinds of barcode a label can hold. */
export const BARCODE_FORMATS = ["upca", "ean13", "code128"] as const;

export type BarcodeFormat = (typeof BARCODE_FORMATS)[number];

/**
 * A barcode, with what it holds printed under it. How wide it is follows from
 * what it holds and `barWidth`, the width of its narrowest bar. `height` is the
 * bars' own. The text can hold fields, and is not checked against the format.
 */
export interface BarcodeElement {
  type: "barcode";
  x: number;
  y: number;
  text: string;
  format: BarcodeFormat;
  barWidth: number;
  height: number;
  [property: string]: unknown;
}
