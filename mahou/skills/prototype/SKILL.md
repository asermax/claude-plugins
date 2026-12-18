---
name: prototype
description: Loaded by other skills to show the user a screen element, or the options for a piece of the visual direction (palette, icons, logo, fonts), as a working HTML prototype and iterate it with them, round by round, until it matches what they want. Carries how the file is built and opened, and one reference per variant for how its rounds run. The loading skill says what the prototype is of and which decisions it stands for.
user-invocable: false
allowed-tools: Read, Write, Bash
---

Load mahou:basics first. Then read `.mahou/prototype.md` if present.

# Prototype

A prototype is a picture the user can look at and poke, standing in for something that does not exist yet: a screen element, or the palette, icons, logo or fonts a product will use. It answers "what would this look like" faster than prose, and it exposes the questions prose hides. The skill that loads this one says what the prototype is of and what is already decided about it. The prototype shows only that; it decides nothing.

## Variants

Read the reference for the variant the loading skill asks for, and follow it in addition to this file.

| The prototype shows | Reference |
|---|---|
| A screen element: where it sits, its states, its interactions | `references/screen-element.md` |
| The options for one piece of the visual direction, side by side, for the user to pick | `references/visual-direction.md` |

## The file

One HTML file per prototype, written to the change's scratch folder at `prototypes/<name>.html`, per the convention in mahou:basics. It keeps the same path on every round. A screen element that stands alone is one file. A flow of screens that lead to one another, such as an admin's list, create and item pages, is one file for the whole flow, named after the flow: its links, buttons and dialogs move between the screens inside the file, instead of one file per screen. When the flow's addresses carry what a screen shows (a page number, a search, a filter), draw a fake browser address bar at the top of the file showing the current URL, changing as the person moves, so the person reviews the addresses with the screens.

Write the file by hand, with its CSS and script inline and no external dependencies, no build step and no framework, for the visual-direction prototypes and for a screen element with no frontend project installed locally.

For a screen element, build the file from the project's real components when the change targets a frontend project that is installed locally. Read `.mahou/prototype.md` when present: it carries the project's prototype rig. When it is absent, build the rig from the project's stack:

- Read how the project builds and styles its screens: its bundler configuration, its CSS pipeline, its component library, and the style imports and providers its own entry sets up.
- Keep the rig's sources in `prototypes-src/` in the change's scratch folder: one entry per screen or per flow at `prototypes-src/<name>.tsx`, and `prototypes-src/shared.tsx` for the chrome and the fixed example data that screens share.
- Use the component library's components for every control, such as its select, switch, checkbox, table, breadcrumbs and dialog with its close button; never a raw HTML `<select>`, a raw checkbox or a modal built from `div`s. The raw elements drop the library's look and behaviour, including what they hide, such as where a dialog's close button sits.
- Build each entry against the project's installed `node_modules` into `prototypes/<name>.html`, as one self-contained file. When the CSS pipeline extracts styles only from the files it scans, such as an atomic CSS extractor, add the component library's compiled output to those files besides the prototype's sources. The library's compiled components carry their own styles, such as a dialog's close-button position, and the extractor leaves out every style it does not scan.
- Mount the entry synchronously, so the DOM and the control strip's buttons exist when an iframe's `load` event fires. Both Plannotator and mahou:canvas's `html` mock read them then.

Once the first build works, write the rig to `.mahou/prototype.md`: the build command, the style imports, the providers and the theme wrapper the entry needs, and the UI packages to import. Tell the user what you wrote.

Open the file with Plannotator, backgrounded, every round:

```
plannotator annotate --render-html {absolute-path-to-prototype.html} --title "{element name}"
```

The command returns when the user submits, and its output carries their annotations on the rendered page. Read them as that round's pick or corrections. An annotation can carry an attached image, listed with its path; read it and copy it to `prototypes/refs/` in the change's scratch folder, so later rounds can point at it. Never poll; the result arrives on its own. When the session times out before the user submits, start it again with the same command and tell the user it restarted. The user can also answer in the chat instead of annotating; take whichever arrives first.

Example data is one fixed set, used by every alternative and every state, so the user compares the design and not the data.

The screen shows only what the product would show. Put text that explains the prototype or the design to the reader in the text above the controls or in an alternative's line. Examples are who sees an element and what a control is for.

A new prototype starts from the prototypes already settled for the same product in the change's `prototypes/` folder. It reuses their header, menus, titles, components, badges, palette, icons, logo and fonts as they are, and changes only what the new element needs. A prototype built from real components starts instead from the sources in the change's `prototypes-src/`: it imports the shared chrome and the example data from `prototypes-src/shared.tsx`, and changes only what the new screen needs. When a subagent builds it, the subagent's prompt names those files as the base.

The file is the loading skill's to use once the rounds end; what becomes of it is that skill's concern.
