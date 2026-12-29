# Dotforge core

The `.dotforge` file format for JavaScript: its types, and reading and writing it. [Dotforge](https://github.com/tailstory/dotforge) is the editor.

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

For other languages, [`schemas/document.schema.json`](schemas/document.schema.json) is the format as a JSON Schema.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) covers setup and releases. [AGENTS.md](AGENTS.md) covers the checks and the rules.

## License

Copyright 2025 Tailstory. [Apache 2.0](LICENSE).
