/** A label. Sizes and positions are millimetres. */
export interface DotforgeDocument {
  width: number;
  height: number;
  elements: TextElement[];
  [property: string]: unknown;
}

/** Text, placed by its top left corner. */
export interface TextElement {
  type: "text";
  x: number;
  y: number;
  text: string;
  fontSize: number;
  [property: string]: unknown;
}
