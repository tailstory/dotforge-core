import assert from "node:assert/strict";
import { test } from "node:test";
import { documentFields, fillDocument } from "@dotforge/core";

function label(...texts) {
  return {
    width: 50,
    height: 25,
    elements: texts.map((text) => ({
      type: "text",
      x: 5,
      y: 5,
      text,
      fontSize: 3,
    })),
  };
}

function filled(text, values) {
  return fillDocument(label(text), values).elements[0].text;
}

test("fields are listed once each, in order", () => {
  const document = label("{{Size}} of {{ Style No }}", "Plain", "{{Size}}");
  assert.deepEqual(documentFields(document), ["Size", "Style No"]);
});

test("a barcode's fields are filled like text", () => {
  const document = {
    ...label("{{UPC}}"),
    elements: [
      {
        type: "barcode",
        x: 5,
        y: 5,
        text: "{{UPC}}",
        format: "upca",
        barWidth: 0.375,
        height: 10,
      },
    ],
  };
  assert.deepEqual(documentFields(document), ["UPC"]);
  const [element] = fillDocument(document, { UPC: "012345678905" }).elements;
  assert.equal(element.text, "012345678905");
});

test("braces that hold no name are text", () => {
  const document = label("{{}} {{ }} {Size} {{Size}");
  assert.deepEqual(documentFields(document), []);
  assert.deepEqual(fillDocument(document, { "": "x", Size: "L" }), document);
});

test("every field is filled, with or without spaces inside it", () => {
  assert.equal(
    filled("{{Size}}, {{ Size }}, {{Color}}", { Size: "L", Color: "Red" }),
    "L, L, Red",
  );
});

test("a field with no value stays, and an empty value empties it", () => {
  assert.equal(filled("{{Size}} {{Note}}", { Note: "" }), "{{Size}} ");
  assert.equal(filled("{{constructor}}", {}), "{{constructor}}");
});

test("a value is put in as it is", () => {
  assert.equal(filled("{{A}}", { A: "$& {{B}}", B: "no" }), "$& {{B}}");
});

test("filling keeps everything else and leaves the original alone", () => {
  const document = { ...label("{{Size}}"), author: "someone" };
  const before = structuredClone(document);
  const result = fillDocument(document, { Size: "L" });
  assert.deepEqual(result, {
    ...before,
    elements: [{ ...before.elements[0], text: "L" }],
  });
  assert.deepEqual(document, before);
});
