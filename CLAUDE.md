# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Chrome extension called "Star Stream" that provides a beautiful bookmark new tab page. The extension allows users to:

1. View bookmarks in a customizable grid or list layout
2. Search bookmarks and the web
3. Export bookmarks to Markdown format
4. Manage a weekly todo list
5. Customize the appearance with different backgrounds and settings

## Codebase Structure

- `manifest.json` - Chrome extension manifest file
- `background.js` - Background script for handling extension tasks
- `newtab.html/css/js` - New tab page implementation with bookmark management
- `popup.html/css/js` - Popup interface for exporting bookmarks
- `lunar.js` - Lunar calendar conversion utilities
- `icons/` - Extension icons

## Architecture

The extension is structured around several key modules:

1. **Bookmark Management** - Loads and displays Chrome bookmarks in grid or list views
2. **Search** - Supports both bookmark search and web search with multiple engines
3. **Todo List** - Weekly task management with subtasks and deadlines
4. **Settings** - Customization options for appearance and behavior
5. **Lunar Calendar** - Chinese lunar calendar conversion for festivals

## Key Features

- Multiple view modes (grid, list, todo)
- Folder navigation
- Search functionality with multiple engines
- Customizable appearance (backgrounds, colors, layouts)
- Todo list with subtasks and deadlines
- Bookmark export to Markdown
- Calendar with Chinese festivals

## Common Development Tasks

### Modifying Bookmark Display
- Edit `newtab.js` in the `Bookmarks` module
- Update styles in `newtab.css` for grid/list views

### Adding New Search Engines
- Update `SearchEngine` module in `newtab.js`
- Add new options to search engine selection in `newtab.html`

### Modifying Todo Functionality
- Work with the `Todo` module in `newtab.js`
- Update styles in `newtab.css` for todo view

### Changing Settings Options
- Modify settings panel in `newtab.html`
- Update `Settings` module in `newtab.js`

### Updating Calendar Features
- Work with `DateTime` and `LunarCalendar` modules
- Update calendar styles in `newtab.css`

## File Relationships

- `newtab.html` - Main UI structure
- `newtab.css` - All styling
- `newtab.js` - Main application logic (modular structure)
- `lunar.js` - Calendar utilities (standalone module)
- `popup.js` - Popup functionality for export
- `background.js` - Extension background tasks