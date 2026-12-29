import assert from "node:assert/strict";
import { test } from "node:test";
import {
  InvalidDocumentError,
  MAX_DIMENSION_MM,
  parseDocument,
  serializeDocument,
} from "@dotforge/core";

const element = { type: "text", x: 5, y: 10, text: "Hello", fontSize: 3 };
const label = { width: 100, height: 150, elements: [element] };

test("a document survives being written and read", () => {
  assert.deepEqual(parseDocument(serializeDocument(label)), label);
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
}
