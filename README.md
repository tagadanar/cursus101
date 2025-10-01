# Cursus101 - Interactive Curriculum Visualization

A beautiful, interactive web application for visualizing and **editing** IT curriculum progression through force-directed graphs.

## ✨ Features

### 📊 Visualization
- **Interactive Graph Visualization**: Explore knowledge nodes and their dependencies
- **Multiple View Modes**: Graph, Timeline, and Tree views
- **Smart Filtering**: Filter by semester, level, category, and hours
- **Search Functionality**: Find specific topics quickly
- **Responsive Design**: Works on desktop and mobile devices
- **Visual Hierarchy**: Color-coded by difficulty level and sized by hours

### ✏️ Full Editing Capabilities
- **Complete CRUD Operations**: Create, edit, update, and delete nodes, edges, and modules
- **Visual Node Editing**: Click nodes to edit all properties (name, category, hours, description, etc.)
- **Edge Creation**: Visual two-click edge creation with type selection (prerequisite/builds-upon/related)
- **Semester Editor**: Edit semester structure, modules, and capstone projects
- **Category Manager**: Rename, merge, and organize categories
- **Validation System**: Automatic detection of circular dependencies, orphaned nodes, and data issues
- **Undo/Redo**: 50-level history with keyboard shortcuts
- **Context Menu**: Right-click nodes for quick actions

### 💾 Data Persistence
- **localStorage Auto-Save**: All edits automatically saved to browser storage
- **Export/Import JSON**: Backup and share curriculum data as JSON files
- **Visual Save Indicator**: Green "Saved" badge shows last save time
- **No Backend Required**: Perfect for static hosting (GitHub Pages, Netlify, Vercel)
- **Cross-Browser Sync**: Export from one browser, import to another

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/cursus101.git
cd cursus101
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Using the Application

1. **View Mode** (default): Explore the curriculum, click nodes for details
2. **Edit Mode** (Ctrl+E): Click "Edit" button to enable editing
   - Press `N` to add nodes
   - Click nodes to edit properties
   - Click "Add Connection" to create edges
   - Right-click nodes for more options
   - Use undo/redo (Ctrl+Z / Ctrl+Y)
3. **Export/Import**: Use download/upload icons in header to backup data

### Build for Production

```bash
npm run build
```

The optimized build will be in the `dist/` directory.

### Deploy to GitHub Pages

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment instructions.

**Quick deploy:**
```bash
npm install --save-dev gh-pages
npm run build
npx gh-pages -d dist
```

## 📁 Project Structure

```
cursus101/
├── src/
│   ├── components/
│   │   ├── Graph/         # D3 graph visualization
│   │   ├── Editor/        # Editing components (EdgeEditor, ValidationPanel, etc.)
│   │   ├── Sidebar/       # Node details and module views
│   │   ├── Filter/        # Filtering controls
│   │   └── Header/        # Main header with edit controls
│   ├── data/
│   │   ├── types.ts       # TypeScript interfaces
│   │   └── parser.ts      # Data parsing utilities
│   ├── store/
│   │   └── useStore.ts    # Zustand state management with localStorage
│   └── styles/            # Global CSS and animations
├── public/
│   └── courses/           # JSON course data files
├── tests/                 # Playwright end-to-end tests
├── CLAUDE.md              # Project specifications
├── EDITING_FEATURES.md    # Complete editing features documentation
└── DEPLOYMENT.md          # Deployment guide for GitHub Pages
```

## 🛠️ Technology Stack

- **React 18** with TypeScript
- **D3.js** for force-directed graph visualization
- **Tailwind CSS** for styling
- **Vite** for fast development and optimized builds
- **Zustand** for state management with localStorage persistence
- **Lucide React** for icons
- **Playwright** for end-to-end testing

## 📊 Data Architecture

### localStorage Keys
- `cursus101-data` - Main graph data, semesters, filters
- `cursus101-complete-modules` - Detailed course/step data

### Export Format
JSON files with version `1.1` containing:
- Graph data (nodes + edges)
- Semester structure
- Complete module courses

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed data persistence documentation.

## 🧪 Testing

Run end-to-end tests with Playwright:
```bash
npm test                    # Run all tests
npm test editing.spec.ts    # Run editing tests only
npm test -- --headed        # Watch tests run
```

**Test Coverage:**
- ✅ 99/99 tests passing (100%)
- ✅ All editing features tested
- ✅ localStorage persistence verified
- ✅ Export/import functionality validated

## 📖 Documentation

- **[CLAUDE.md](./CLAUDE.md)** - Complete project specifications and architecture
- **[EDITING_FEATURES.md](./EDITING_FEATURES.md)** - Full editing features documentation
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Deployment guide for GitHub Pages

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Submit a pull request

## 📝 License

MIT License - See [LICENSE](./LICENSE) for details

---

**Made with ❤️ for curriculum visualization and editing**