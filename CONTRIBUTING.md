# Contributing to Dotforge core

Rules for every Tailstory repository are at [docs.tailstory.dev/conventions](https://docs.tailstory.dev/conventions/). The checks to run before a pull request, and the rules of this repository, are in [AGENTS.md](AGENTS.md).

## Set up

Needs the Node version in `.nvmrc`.

```bash
npm ci
npm test
```

To try a change in the [editor](https://github.com/tailstory/dotforge), pack it here and install the file there:

```bash
npm pack
npm install --no-save ../dotforge-core/dotforge-core-<version>.tgz
```

## Pull requests

- The title is a [Conventional Commit](https://www.conventionalcommits.org/), such as `feat: add barcodes`. Pull requests are squash-merged, so it becomes the commit.
- A change to the format or its checks comes with a test.
- A change people who use the package will notice raises the version in `package.json`.

## Releases

1. Publish a GitHub release whose tag is the version, such as `0.10.0`.
2. The release workflow tests the package and stages it on npm.
3. Approve the staged version on npm.
