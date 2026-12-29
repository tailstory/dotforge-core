import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  BARCODE_FORMATS,
  InvalidDocumentError,
  MAX_DIMENSION_MM,
  parseDocument,
  serializeDocument,
  TEXT_ALIGNS,
} from "@dotforge/core";
import Ajv from "ajv/dist/2020.js";

const schema = new URL("../schemas/document.schema.json", import.meta.url);
const matchesSchema = new Ajv().compile(JSON.parse(readFileSync(schema)));

const element = { type: "text", x: 5, y: 10, text: "Hello", fontSize: 3 };
const barcode = {
  type: "barcode",
  x: 5,
  y: 20,
  text: "{{UPC}}",
  format: "upca",
  barWidth: 0.375,
  height: 12,
};
const label = { width: 100, height: 150, elements: [element] };

test("a document survives being written and read", () => {
  assert.deepEqual(parseDocument(serializeDocument(label)), label);
});

test("the schema accepts what the package accepts", () => {
  const largest = { ...label, width: MAX_DIMENSION_MM };
  const barcodes = BARCODE_FORMATS.map((format) => ({
    ...label,
    elements: [element, { ...barcode, format }],
  }));
  const boxes = TEXT_ALIGNS.map((align) => ({
    ...label,
    elements: [{ ...element, bold: true, width: 40, align }],
  }));
  for (const document of [label, largest, ...barcodes, ...boxes]) {
    assert.deepEqual(parseDocument(JSON.stringify(document)), document);
    assert.ok(matchesSchema(document));
  }
});

test("properties the format does not define are kept", () => {
  const extended = {
    ...label,
    author: "someone",
    elements: [{ ...element, id: "a" }],
  };
  assert.deepEqual(parseDocument(JSON.stringify(extended)), extended);
});

test("text outside the page is allowed", () => {
  const outside = { ...label, elements: [{ ...element, x: -5, y: 500 }] };
  assert.deepEqual(parseDocument(JSON.stringify(outside)), outside);
});

const refused = {
  "text that is not JSON": ["{", /JSON/],
  "a list": ["[]", /document/],
  null: ["null", /document/],
  "a missing width": [{ ...label, width: undefined }, /width/],
  "a height of 0": [{ ...label, height: 0 }, /height/],
  "a side that is too long": [
    { ...label, width: MAX_DIMENSION_MM + 1 },
    /width/,
  ],
  "missing elements": [{ ...label, elements: undefined }, /elements/],
  "an element that is null": [{ ...label, elements: [null] }, /elements\[0\]/],
  "an unknown kind of element": [
    { ...label, elements: [element, { ...element, type: "image" }] },
    /elements\[1\]\.type/,
  ],
  "text that is a number": [
    { ...label, elements: [{ ...element, text: 5 }] },
    /elements\[0\]\.text/,
  ],
  "a position that is text": [
    { ...label, elements: [{ ...element, x: "5" }] },
    /elements\[0\]\.x/,
  ],
  "a font size of 0": [
    { ...label, elements: [{ ...element, fontSize: 0 }] },
    /elements\[0\]\.fontSize/,
  ],
  "a width of 0": [
    { ...label, elements: [{ ...element, width: 0 }] },
    /elements\[0\]\.width/,
  ],
  "an unknown alignment": [
    { ...label, elements: [{ ...element, align: "middle" }] },
    /elements\[0\]\.align/,
  ],
  "a weight that is text": [
    { ...label, elements: [{ ...element, bold: "yes" }] },
    /elements\[0\]\.bold/,
  ],
  "an unknown kind of barcode": [
    { ...label, elements: [{ ...barcode, format: "morse" }] },
    /elements\[0\]\.format/,
  ],
  "a barcode with no bars": [
    { ...label, elements: [{ ...barcode, barWidth: 0 }] },
    /elements\[0\]\.barWidth/,
  ],
  "a barcode with no height": [
    { ...label, elements: [{ ...barcode, height: undefined }] },
    /elements\[0\]\.height/,
  ],
  "a number too large to hold": [
    '{"width":1e999,"height":10,"elements":[]}',
    /width/,
  ],
};

for (const [name, [contents, message]] of Object.entries(refused)) {
  test(`${name} is refused`, () => {
    const text =
      typeof contents === "string" ? contents : JSON.stringify(contents);
    assert.throws(
      () => parseDocument(text),
      (error) =>
        error instanceof InvalidDocumentError && message.test(error.message),
    );
  });

  // What is not JSON has nothing to hold against the schema.
  if (typeof contents === "object") {
    test(`the schema refuses ${name}`, () => {
      assert.ok(!matchesSchema(JSON.parse(JSON.stringify(contents))));
    });
  }
}
