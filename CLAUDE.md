# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Star Stream is a Chrome extension that provides a beautiful bookmark new tab page experience. Users can organize bookmarks in grid or list layouts, search across bookmarks and the web, manage weekly tasks, and customize the appearance with various backgrounds and settings. The project uses TypeScript for type safety and Tailwind CSS for styling.

## Build and Development Commands

```bash
# Install dependencies
npm install

# Build TypeScript and CSS (for production)
npm run build

# Start development mode (watch TypeScript and Tailwind)
npm run dev

# Build only CSS with Tailwind
npm run build:css
```

## Project Structure

The source code is organized in `src/`:

- `src/newtab/` - Main new tab page (newtab.ts, newtab.html)
- `src/popup/` - Popup interface for bookmark export (popup.ts, popup.html, style.css)
- `src/background/` - Service worker for extension lifecycle (background.ts)
- `src/types/` - TypeScript type definitions (index.ts, chrome.d.ts)
- `src/utils/` - Utility functions (lunar.ts for lunar calendar)

Compiled output:
- `dist/` - Compiled JavaScript files organized by module (newtab/, popup/, background/, utils/)
- `public/` - Static assets and compiled CSS (newtab.css, icons/, manifest.json)

## Architecture Overview

### Core Architecture Pattern

The extension uses a modular architecture in TypeScript with global state management:

1. **newtab.ts** - Monolithic main application file (~1000+ lines) with multiple module objects:
   - `Utils` - HTML escaping, date formatting, favicon utilities
   - `DateTime` - Time/date display, festival calculation, lunar calendar integration
   - `LunarCalendar` - Imported from utils/lunar.ts, handles lunar date conversion
   - `Bookmarks` - Chrome bookmark API integration, tree navigation
   - `SearchEngine` - Search functionality (bookmarks, Baidu, Google, Bing, DuckDuckGo)
   - `Todo` - Task management with subtasks and deadlines
   - `Settings` - User preferences, appearance customization
   - `UI` - DOM manipulation and view rendering (grid/list/todo views)
   - `App` - Main initialization and event handler setup

2. **background.ts** - Extension lifecycle management
   - Initializes default settings on extension install
   - Stores settings via `chrome.storage.sync`

3. **popup.ts** - Bookmark export interface
   - Integrates with `chrome.bookmarks.getTree()` API
   - Markdown generation from bookmark tree structure
   - Supports preview and file download

### Key Data Structures

**Settings Interface** (src/types/index.ts):
- Background mode: solid color, gradient, or image
- Grid layout: items per row
- Default view: grid, list, or todo
- Display preferences: favicons, new tab behavior, search engine

**Bookmark Interface**:
- Flat tree structure with `children` property for folders
- Chrome API integration maintains folder IDs for navigation

**Task Interface**:
- Hierarchical task structure with parent/child relationships
- Deadline (ddl) field for task expiration
- Timestamps for creation and completion

### Styling

Uses Tailwind CSS (via `tailwind.config.js`) with custom color palette:
- Primary colors for main UI elements
- Secondary colors for accents
- Compiled output: `public/newtab.css`

## Chrome Extension APIs Used

- **chrome.bookmarks** - Load, query, and navigate bookmark tree
- **chrome.storage.sync** - Persist user settings across devices
- **chrome.tabs** - Create and manage browser tabs
- **chrome.runtime** - Handle extension installation and events

## Development Notes

### TypeScript Compilation

- Output: `dist/` (source maps enabled for debugging)
- Target: ES2020
- Strict mode enabled
- Chrome types: `@types/chrome`

### Updating Bookmarks Display

Bookmark rendering logic is in newtab.ts `Bookmarks` and `UI` modules. Grid/list switching controlled by `settings.defaultView`. Favicons loaded via Google Favicon API.

### Adding Search Engines

Search engines defined in `SearchEngine` module as URL templates. Add new entries to `SearchEngine.engines` array and corresponding UI options in `newtab.html`.

### Task Management

Todo interface integrates with `WeeklyTodos` structure (week number as key). Subtasks use `parentId` field for hierarchy. `DateTime.getWeekNumber()` used for weekly organization.

### Extending Settings

Add new settings to `Settings` interface in src/types/index.ts, initialize defaults in background.ts, and add UI controls in newtab.html with corresponding handlers in Settings module.

## Build System Setup

The project uses TypeScript with ES2020 modules and Tailwind CSS. The build system is configured to:

1. **TypeScript Compilation** - Compiles `src/**/*.ts` to `dist/` with ES2020 module format (ESM)
2. **CSS Processing** - Compiles `src/newtab/newtab.css` through Tailwind to `public/newtab.css`

### Module Loading

Since the compiled code uses ES modules, HTML files must load scripts with `type="module"`:
- `src/newtab/newtab.html` - Loads `<script type="module" src="../../dist/newtab/newtab.js">`
- `src/popup/popup.html` - Loads `<script type="module" src="../../dist/popup/popup.js">`
- Background service worker (manifest) loads `dist/background/background.js` (no `type="module"` needed for service workers)

The `type="module"` attribute enables ES module support in the browser, allowing:
- `import` statements in compiled code (e.g., newtab.js imports lunar.js)
- Proper scoping and module isolation
- Support for circular dependencies

### File Paths

All paths in HTML files and manifest.json point to the compiled output in `dist/` and `public/`:
- Background service worker: `dist/background/background.js`
- Newtab scripts: `dist/newtab/newtab.js` (which imports `../utils/lunar`)
- Popup script: `dist/popup/popup.js`
- CSS: `public/newtab.css`
- HTML files remain in `src/` directories with relative paths to compiled assets