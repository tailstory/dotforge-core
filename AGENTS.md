# Dotforge core

Rules for every Tailstory repository are at [docs.tailstory.dev/conventions](https://docs.tailstory.dev/conventions/). Usage is in [README.md](README.md). Setup and releases are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Checks

```bash
npm ci
npm run lint          # npm run format fixes what it can
npm test              # builds first
```

## Rules

- **This package is the `.dotforge` format.** `src/document.ts` holds its types and `src/file.ts` reads, checks and writes it. `schemas/document.schema.json` says the same for other languages, and the tests hold it to the checks. All three change together.
- **A field is `{{Name}}` inside text**, and `src/fields.ts` is the only place that knows it.
- **What the format does not define is kept.** Reading and writing a file loses nothing another program put there.
- **A check names the field that is wrong**, such as `elements[1].fontSize`.
- **It runs anywhere JavaScript does.** It has no dependencies and uses nothing only Node or only browsers have.
- **Tests import `@dotforge/core`**, so they cover what the package exports.
- **This repository is public.** It names no customer or private system.
