# Contributing

## Setup

You need the [Node.js](https://nodejs.org/) version in [`.node-version`](.node-version).

```bash
npm ci
npm run dev
```

`npm run dev` serves the preview in a browser with a sample diagram, which is the fastest way to work on rendering.

To run the real extension, open this repository in VS Code and press `F5`. Run `npm run build` first, since the launch configuration uses the built files.

## Commands

Run these from the repository root.

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Preview in a browser |
| `npm run build` | Build the extension |
| `npm run check` | Lint, typecheck and unit tests. CI runs this |
| `npm test` | Unit tests only |
| `npm run lint:fix` | Fix formatting and lint errors |
| `npm run package` | Build the `.vsix` |

End-to-end tests run from `apps/vscode`, against a production build. CI runs them too:

```bash
npx playwright install chromium
npx playwright test
```

## Where things are

The [architecture guide](docs/design/architecture.md) describes each module and the dependency rules, which a test enforces. Before proposing a feature, check [Design decisions](docs/design/design-decisions.md).

## Common changes

**Add an icon**

1. Add the name to `ICON_NAMES` in `src/model/types.ts`.
2. Add its description to `ICON_META` in `src/model/icons.ts`.
3. Add its artwork to `ICON_SHAPES` in `src/scene/icons.ts`, on a 24×24 grid.
4. Add the name to `syntaxes/dav.tmLanguage.json`, in the same position.
5. Update the list and counts in `docs/reference/specification.md`, and the count in `apps/vscode/README.md` and `CHANGELOG.md`.

The type checker catches a missing step 2 or 3, and tests catch steps 4 and 5. Check that a misspelling of an existing icon still suggests the right name, because ties go to the earlier name in `ICON_NAMES`.

**Add a sample**

1. Add the file to `examples/`, then import it with `?raw` and list it in `SAMPLE_TEMPLATES` in `src/samples/index.ts`. A test fails when a file in `examples/` is not listed. Then add it to `docs/guide/examples.md`, with the SVG that `node svg.mjs` in `promo/pv` exports for it.
2. Add its limit to `CROSSING_BUDGET` in `src/layout/__tests__/layout.test.ts`, once for each.

**Add an attribute**

1. Add it to `ATTRIBUTE_SCHEMA` in `src/dsl/schema.ts`, which drives validation.
2. For a new attribute name, add it to `ATTRIBUTE_KEYS` in `src/dsl/complete.ts` and to the attribute pattern in `syntaxes/dav.tmLanguage.json`.
3. Read it in `src/dsl/analyze.ts`, and add it to the model.
4. If the layout reads it, add it to `shapeKey` in `src/layout/index.ts`, or to `drawnKey` if it only changes the rails the layout draws to compare arrangements. A layout is kept under these keys, and an attribute they lack leaves an old layout in place after an edit.
5. Update `docs/reference/specification.md`, the in-app docs in `src/editor/docs/`, and the prompt in `src/prompt/index.ts`.

Within a major version, only make [compatible changes](docs/reference/specification.md#compatibility) to the language: every `2.x` release reads `.dav` v2 as it is.

**Change the language, specification or layout guide**

`npm test` and `npm run build` regenerate the files in `skills/dav-diagrams/` and `skills/dav-reading/` that come from the parser, `docs/` and `examples/`. Commit them with your change, or CI fails.

**Change the command line**

Update the usage texts in `src/cli/`, both READMEs and `skills/dav-cli/SKILL.md`. A test fails when the skill names an option the command does not have. `npm test` and `npm run build` copy `apps/cli/README.md` into the skill, as `skills/dav-cli/references/manual.md`. Commit it with your change, or CI fails.
**Change the layout**

Read the [exact rules and invariants](docs/layout/rules.md) first. The figures of [How diagrams are laid out](docs/layout/README.md) are held to what the layout draws: when a change draws one of them differently, `npm test` fails until it is exported again, with the command on the first line of its `.dav` file, and the text beside it still says what the figure shows.

Then compare the pictures with `develop` and look at every one that changed: `npm run eval:layout -- compare develop .`. How a layout change is evaluated is in [Evaluating a layout change](docs/maintainers/layout-evaluation.md).

## Pull requests

- Open pull requests against `develop`, the default branch. `main` takes only releases and urgent fixes; see [Branches](docs/maintainers/releasing.md#branches).
- Keep each pull request to one purpose.
- Add a test for a bug fix or new behavior.
- `npm run check` should pass, and the end-to-end tests too if the preview or export changed.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), with the module as the scope, such as `fix(layout): ...`.
- All documentation and code comments are in English.
