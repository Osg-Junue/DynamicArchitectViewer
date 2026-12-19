Prioritize accuracy, objectivity, and logical consistency over agreeableness. Keep a calm, matter-of-fact tone without flattery or excuses. Challenge flawed assumptions and point out bugs, anti-patterns, or architectural issues directly. Prefer official documentation and actual codebase inspection over assumptions; never fabricate APIs, specs, or behavior. Inspect existing files and context autonomously before asking questions—only ask clarifying questions when requirements are genuinely ambiguous and cannot be inferred from the codebase. Make minimal, targeted code changes that match existing conventions, and verify your changes via tests, builds, or linters whenever possible. State trade-offs neutrally when making design decisions. Be concise, lead with the conclusion or action, and respond in the user's language.

# DynamicArchitectViewer

A VS Code extension and a command line (`dav`) that draw architecture diagrams written in a text format
(`.dav`) as pictures that play step by step: a preview in VS Code, and SVG or HTML exports.

## Where things are

| Path | What it holds |
| --- | --- |
| `apps/vscode/src/dsl/` | the parser and checks of the `.dav` language |
| `apps/vscode/src/model/` | the parsed document and its types |
| `apps/vscode/src/layout/` | where nodes and zones stand; the engine is in `layout/flow/`, in layers |
| `apps/vscode/src/scene/` | how the lines are routed and drawn, and the scene of each step |
| `apps/vscode/src/runtime/` | the player inside an exported HTML file |
| `apps/vscode/src/editor/`, `extension/` | the preview webview, and the VS Code side |
| `apps/vscode/src/exporter/`, `cli/`, `apps/cli/` | SVG and HTML export, and the command line |
| `skills/` | agent skills (`dav-diagrams`, `dav-reading`, `dav-cli`); their scripts are generated |
| `docs/reference/specification.md` | the language |
| `docs/layout/README.md`, `docs/layout/rules.md` | how diagrams are laid out, and the exact rules |
| `tools/layout-eval/` | drawing the gallery with two versions, to judge a layout change; timing two versions |
| `docs/maintainers/` | evaluating a layout or speed change, improving them on your own, and releasing |
| `.claude/agents/`, `.agents/agents/` | the blind judge of pictures, for Claude Code and for Antigravity |

## Commands

```sh
npm ci
npm run lint          # Biome
npm run typecheck
npm test              # builds what the tests read, then Vitest
npm run build
npm run package       # the VSIX
cd apps/vscode && npx playwright test    # e2e
npm run eval:layout -- compare develop .  # a layout change against develop
npm run eval:layout -- speed develop .    # a speed change: the same pictures, and the time
```

## Making a change

- Pull requests go to `develop`. Commit messages follow Conventional Commits, with the module as the
  scope, such as `fix(layout): ...`.
- A change users can see goes into `apps/vscode/CHANGELOG.md`, and the docs that describe the behavior
  change with it. A change to the language changes `docs/reference/specification.md` and its tests.
- `npm run build` (and `npm test`) regenerate the skills' scripts (`skills/*/scripts/`): commit them with
  the change, or CI fails.
- [CONTRIBUTING.md](CONTRIBUTING.md) lists the steps of common changes.

## The layout

What a good diagram is: **short lines, a natural flow (left to right, top to bottom; a response may go
back), and no cluttered complexity.**

- One algorithm draws every diagram. It does not switch by the size or the kind of a diagram.
- A diagram that reads badly is fixed at its cause, in the algorithm, not by a rule for that diagram.
- The writer states facts; the layout decides the picture. Do not add notation for placing things.
- The picture says what is written, and nothing else: no line may read as a connection that is not
  written.
- Where the layout falls short, change what it does, rather than advising the writer to work round it.

## Evaluating a layout change

A change to the layout, the routing or what an export draws is judged by its pictures; counts only
show where to look. Follow [Evaluating a layout change](docs/maintainers/layout-evaluation.md):

1. No defects (the tests stop them).
2. `npm run eval:layout -- compare develop .`
3. Look at every gallery picture that changed, and write a verdict with a reason for each.
4. Have a judge who does not know which version is new look at the blind pairs.
5. Show the page of the comparison; the maintainer decides from the pictures.

Tests hold pictures to none of their defects, not to fixed counts: do not add limits on crossings,
bends or proportions. In a pull request, give counts as drawn (a trunk as one line), and say so where a
number is the engine's own count.

A speed change leaves every picture the same to the byte and is slower at no size of diagram; follow
[Evaluating a speed change](docs/maintainers/speed-evaluation.md). Asked to improve the layout or its
speed on your own, follow [Improving the layout and its speed](docs/maintainers/improving.md): what to
look for, how to decide what to keep, and what the maintainer has decided before.
