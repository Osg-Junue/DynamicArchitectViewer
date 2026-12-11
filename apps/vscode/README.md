# DynamicArchitectViewer

<a href="https://youtu.be/wFpWjMfTAGQ"><img src="media/video.jpg" alt="Play your architecture: the video on YouTube"></a>

Write architecture and screen-flow diagrams as text, then play them step by step.

**[Try it in the playground](https://osg-junue.github.io/DynamicArchitectViewer/).** It plays the samples in your browser, draws what you type and saves it as HTML or SVG, with nothing to install.

**[Watch the video](https://youtu.be/wFpWjMfTAGQ).** It shows diagrams playing step by step, a coding agent writing one from a request, and the SVG and HTML exports.

<br>

![Clicking into a step in the editor makes the live preview play that step: retries to a payment provider that keeps failing](media/demo.gif)

A static diagram struggles to show what happens over time. Requests, failovers and retries end up as a tangle of numbered arrows, or in a separate sequence diagram. Here, one diagram plays out in steps, while the structure stays in place.

```dav
title "Checkout"

node browser "Browser" [icon: browser]
group backend "Backend" {
  node api "API" [icon: api]
  node db "Orders DB" [icon: database]
}
node psp "Payment provider" [icon: external]

step "Place an order" {
  animate browser --> api : "POST /orders" [icon: file]
  animate api --> db : "Insert"
}

step "The payment provider fails" {
  state psp [badge: "503", color: red]
  animate api --> psp : "Charge" [icon: payment, color: red]
}
```

## Getting started

1. Run **DynamicArchitectViewer: New Diagram from Sample Template...** from the Command Palette, or open a `.dav` file.
2. Press `Ctrl+Shift+V` (`⌘⇧V` on macOS) to open the preview beside the editor.
3. Play the steps from the toolbar, or move between them with `←` and `→`.

The Export menu in the preview toolbar saves the whole diagram as a standalone HTML file, or exports an animated SVG (with the camera following the flow, or on the whole diagram) or a still SVG — either of every step or of the step the preview shows. When **Show edge labels** is turned on in the preview, standalone HTML and still SVG exports keep edge labels enabled (animated SVG does not). The documentation button next to it opens a guide to the language, with live examples.

## Features

- **Automatic layout.** No coordinates to maintain. [How diagrams are laid out](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/README.md).
- **Live preview** that follows the editor. Move the cursor to highlight an element, and double-click an element to jump to its source.
- **Playback** with step selection, play all, adjustable speed, and a still view of each step.
- **Language support:** highlighting, diagnostics with Quick Fixes, completions for names, attributes and the 60 built-in icons, a formatter that keeps comments, and an outline.
- **Standalone HTML export.** One file that works offline, with a strict Content Security Policy. The source can be extracted from it again.
- **SVG export for READMEs.** An animated SVG plays every step — or just the step in the preview — with the camera following the flow or kept on the whole diagram, and needs no script, so it plays as an image on GitHub and GitLab. A still SVG shows the whole diagram, either as an overview or at a single step.
- **Command line.** The [`dav` command](https://github.com/Osg-Junue/DynamicArchitectViewer#command-line), in the npm package [`dynamic-architect-viewer-cli`](https://www.npmjs.com/package/dynamic-architect-viewer-cli), exports, checks and formats diagrams in a terminal, and keeps the SVG in a README up to date from CI.
- **AI-friendly.** Install agent skills that let Claude Code, GitHub Copilot, Codex and Cursor write, validate and explain `.dav` files, or copy a prompt for chat assistants.
- **Japanese and English UI**, following the VS Code display language.

## Commands

| Command | Shortcut |
| :--- | :--- |
| Open Canvas Preview to the Side | `Ctrl+Shift+V` / `⌘⇧V` |
| Export Standalone HTML | |
| Export SVG Image... | |
| Extract DSL from Standalone HTML... | |
| New Diagram from Sample Template... | |
| Copy AI Prompt Template (.dav v2 Spec) | |
| Install AI Agent Skill... | |

## Learn more

- [AI agent skills](https://github.com/Osg-Junue/DynamicArchitectViewer#ai-agent-skills)
- [Language specification](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/reference/specification.md)
- [Examples](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/guide/examples.md)
- [Report an issue](https://github.com/Osg-Junue/DynamicArchitectViewer/issues)
