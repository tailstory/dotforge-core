/** A label. Sizes and positions are millimetres. */
export interface DotforgeDocument {
  width: number;
  height: number;
  elements: TextElement[];
  [property: string]: unknown;
}

/** Text, placed by its top left corner. It can hold fields, as `{{Name}}`. */
export interface TextElement {
  type: "text";
  x: number;
  y: number;
  text: string;
  fontSize: number;
  [property: string]: unknown;
}
