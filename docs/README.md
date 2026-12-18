# Documentation

**Writing diagrams** ([`guide/`](guide/))

- [Examples](guide/examples.md): the diagrams in `examples/`, each played as an animated SVG
- [Writing a large diagram](guide/large-diagrams.md): what the layout does and does not do with 50 nodes or more, and how to write such a diagram

**How diagrams are laid out** ([`layout/`](layout/))

- [How diagrams are laid out](layout/README.md): what the layout looks for and why, each point with a figure that dav draws, and what the picture shows for what you write
- [The exact rules of the layout](layout/rules.md): the costs, the search, the routing of the lines and the invariants, for changing the layout code

**Reference** ([`reference/`](reference/))

- [Language specification](reference/specification.md): syntax, attributes, icons, diagnostics and compatibility
- [What the checker prints](reference/checker.md): every line of `dav check`, each hint and note by its code, the layout lines and the map
- [The `dav` command](../apps/cli/README.md): installing it, every command and option, what each prints, and the exit codes

The preview also has an interactive guide. Open it with the documentation button in the toolbar. To have a coding agent write and explain `.dav` files, install the [AI agent skills](../README.md#ai-agent-skills).

![The guide inside the preview: steps, icons and the AI agent skills](media/docs-guide.gif)

**Design** ([`design/`](design/))

- [Architecture](design/architecture.md): the pipeline, modules, exported HTML and SVG, and tests
- [Design decisions](design/design-decisions.md): the core principle, why some features are deliberately absent, and why `.dav` v2 changed the language

**Working on the code**

- [Contributing](../CONTRIBUTING.md): setup, commands and common changes
- [Evaluating a layout change](maintainers/layout-evaluation.md): drawing the gallery with two versions, and judging the pictures
- [Releasing](maintainers/releasing.md): publishing to the Marketplace, Open VSX and npm

`media/` holds the animations and images that the READMEs and these pages show.
