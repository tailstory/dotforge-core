# Dotforge core

The `.dotforge` file format for JavaScript: its types, reading and writing it, and filling in its fields. [Dotforge](https://github.com/tailstory/dotforge) is the editor.

```bash
npm install @dotforge/core
```

```js
import { parseDocument, serializeDocument } from "@dotforge/core";

const label = parseDocument(await file.text());
label.elements.push({ type: "text", x: 5, y: 10, text: "Hello", fontSize: 3 });
const contents = serializeDocument(label);
```

Sizes and positions are millimetres. `parseDocument` throws an `InvalidDocumentError` that says what is wrong with a file.

A label holds text and barcodes (`upca`, `ean13` and `code128`). Their text can hold fields, such as `{{Size}}`, and one label can be filled again for each row of a spreadsheet:

```js
import { documentFields, fillDocument } from "@dotforge/core";

documentFields(label); // ["Size"]
const large = fillDocument(label, { Size: "L" });
```

A field with no value stays as it is written.

For other languages, [`schemas/document.schema.json`](schemas/document.schema.json) is the format as a JSON Schema.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) covers setup and releases. [AGENTS.md](AGENTS.md) covers the checks and the rules.

## License

Copyright 2025 Tailstory. [Apache 2.0](LICENSE).
