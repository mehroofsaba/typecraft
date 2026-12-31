# TYPECRAFT

**A typography and composition studio for turning words into visual experiments.**

TypeCraft is a browser-based editor for creating expressive typographic artwork. Arrange text, shapes and images on a canvas, experiment with typefaces and text effects, then export your compositions in formats ready to share or keep editing.

[**Open the live studio →**](https://typecraft-wcz5.onrender.com) · [**View the source code**](https://github.com/mehroofsaba/typecraft)

---

## Explore TypeCraft

### The Studio

Build compositions on a custom-sized artboard with a hands-on editor.

- Add text, rectangles, circles and uploaded images as individual layers.
- Move, resize, rotate, duplicate, reorder, hide and lock layers.
- Adjust typography, colour, opacity, alignment and positioning.
- Work with a grid, alignment guides, zoom and pan controls.
- Undo and redo edits as you refine a composition.

### Typography controls

Make type the focus of your composition with five available typefaces:

- Space Grotesk
- Instrument Serif
- Playfair Display
- Archivo Black
- IBM Plex Mono

Adjust font size, weight, italic styling, letter spacing, line height and alignment. Add outlines and layered copies, or experiment with Curve, Wave, Warp, Kinetic and Variable Weight effects.

### Creative spaces

TypeCraft includes a few places to experiment beyond the main editor:

- **Font Index** — preview and compare typefaces, filter by classification and adjust sample text and weight.
- **Effects Playground** — test text effects and see changes on a live canvas.
- **Chaos Mode** — generate typographic variations from a phrase, direction and seed.
- **Composition Library** — explore preset compositions and open one in the Studio.

### Export and project files

Take your work out of the editor or save it for another session.

- Export artwork as PNG or SVG.
- Create animated GIFs from compositions with motion effects.
- Choose export dimensions and transparent backgrounds where supported.
- Download an editable `.typecraft.json` project file and import it again later.

---

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl / Cmd + Z` | Undo |
| `Shift + Ctrl / Cmd + Z` | Redo |
| `Ctrl / Cmd + Y` | Redo |
| `Ctrl / Cmd + D` | Duplicate selected layer |
| `Delete` / `Backspace` | Delete selected layer |
| Arrow keys | Nudge selected layer |
| `Shift + Arrow` | Nudge by 10 pixels |

---

## Built with

| Technology | Role |
| --- | --- |
| React 18 | Interface and component structure |
| TypeScript | Application logic and types |
| Vite | Development server and production builds |
| React Router | Page navigation |
| Zustand | Editor state and undo/redo history |
| HTML Canvas API | Composition rendering and previews |
| IndexedDB | Saving projects in the browser |
| Lucide React | Interface icons |
| gifenc | Animated GIF encoding |
| CSS | Layout, styling and responsive behaviour |

---

## Run locally

### Requirements

- Node.js 18 or later
- npm

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/mehroofsaba/typecraft.git
   ```

2. Move into the project directory:

   ```bash
   cd typecraft
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed in your terminal.

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

The production build is written to `dist/`. When deploying, configure the host to serve `index.html` for application routes.

---

## Projects and browser storage

TypeCraft stores compositions in the browser using IndexedDB. Projects remain available in the browser where they were created; they are not synced to an account or server. To move a project to another browser or device, export its `.typecraft.json` file and import that file there.

Uploaded images are included in the project data when saved. Keep a separate copy of important project files as a backup.

## A note about fonts

TypeCraft loads its typefaces from Google Fonts. An internet connection is needed to load the intended fonts, and SVG exports reference Google Fonts as well.

---

## License

No license has been specified for this repository yet.
