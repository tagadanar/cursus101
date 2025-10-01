# Cursus101 - Interactive Curriculum Visualization

## 📋 Project Overview
This is a webapp that visualizes an IT curriculum's knowledge progression through interactive graphs, showing how knowledge builds from foundational concepts to advanced topics over 4 semesters.

## 🎯 Project Goals
1. Create a beautiful, interactive visualization of the curriculum structure
2. Show knowledge dependencies and prerequisites clearly
3. Allow users to explore the progression from S1 to S4
4. Display detailed information about each module and topic
5. Provide filtering and navigation capabilities

## 📁 Data Sources (DO NOT MODIFY)
- `IT_knowledge_cursus.md` - Complete 4-year knowledge map with prerequisites
- `S1.md` - Semester 1: Systems Programming, Shell, C, Algorithmic Thinking (600h)
- `S2.md` - Semester 2: Web Development, Databases, Hosting & Networking (600h)
- `S3.md` - Semester 3: Software Architecture, Backend, DevOps, Scalable Systems (600h)
- `S4.md` - Semester 4: Distributed Systems, Data Engineering, Testing & Performance (600h)

## 🏗️ Architecture

### Tech Stack
- **Frontend Framework**: React with TypeScript
- **Visualization Library**: D3.js or Cytoscape.js for interactive graphs
- **Styling**: Tailwind CSS for clean, responsive design
- **Build Tool**: Vite for fast development
- **Data Processing**: Custom parser for markdown files
- **State Management**: React Context or Zustand

### Project Structure
```
cursus101/
├── src/
│   ├── components/
│   │   ├── Graph/           # Main visualization component
│   │   ├── Sidebar/         # Module details and navigation
│   │   ├── Timeline/        # Semester progression view
│   │   ├── Filter/          # Filtering controls
│   │   └── Legend/          # Graph legend
│   ├── data/
│   │   ├── parser.ts        # Markdown parser
│   │   ├── types.ts         # TypeScript interfaces
│   │   └── processor.ts     # Data transformation
│   ├── hooks/
│   │   └── useGraph.ts      # Graph interaction hooks
│   ├── styles/
│   │   └── globals.css      # Global styles
│   └── App.tsx              # Main application
├── public/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 📊 Data Model

### Knowledge Node
```typescript
interface KnowledgeNode {
  id: string;
  name: string;
  category: string;
  year: number;
  semester?: number;
  hours?: number;
  prerequisites: string[];
  description: string;
  projects?: string[];
  level: 'foundation' | 'intermediate' | 'advanced' | 'expert';
}
```

### Semester Module
```typescript
interface Module {
  id: string;
  semester: number;
  name: string;
  hours: number;
  theme: string;
  description: string;
  project: string;
  prerequisites: string[];
}
```

### Graph Edge
```typescript
interface Edge {
  source: string;
  target: string;
  type: 'prerequisite' | 'builds-upon' | 'related';
  weight: number;
}
```

## 🎨 Visualization Features

### 1. Main Graph View
- **Force-directed graph** showing all knowledge nodes
- **Color coding** by category (e.g., Programming, Networking, Security)
- **Size variation** based on hours/importance
- **Interactive nodes** - click for details
- **Animated transitions** when filtering
- **Zoom and pan** capabilities
- **Highlight paths** showing prerequisite chains

### 2. Timeline View
- **Horizontal timeline** showing S1 → S2 → S3 → S4 progression
- **Swimlanes** for different knowledge tracks
- **Milestone markers** for major projects
- **Hour allocation** visualization

### 3. Dependency View
- **Tree structure** showing prerequisite hierarchy
- **Collapsible nodes** for exploration
- **Path highlighting** from basic to advanced

### 4. Filter Options
- By semester (S1, S2, S3, S4)
- By category (Programming, Networking, Security, etc.)
- By level (Foundation, Intermediate, Advanced, Expert)
- By hours (< 50h, 50-100h, > 100h)
- Search by keyword

## 🖥️ UI Components

### Header
- Project title
- View switcher (Graph/Timeline/Tree)
- Search bar
- Filter toggles

### Sidebar (Collapsible)
- Module details panel
- Prerequisites list
- Learning outcomes
- Associated projects
- Hours required
- Related topics

### Main Canvas
- Interactive graph visualization
- Zoom controls
- Reset view button
- Fullscreen toggle

### Legend
- Color mappings
- Node size explanation
- Edge type indicators
- Keyboard shortcuts

## 🔧 Implementation Steps

1. **Parse Markdown Files**
   - Extract modules from S1-S4.md
   - Parse prerequisites from IT_knowledge_cursus.md
   - Build knowledge graph structure

2. **Create Data Structures**
   - Transform parsed data into nodes and edges
   - Calculate layout positions
   - Establish prerequisite chains

3. **Build Visualization**
   - Implement force-directed graph
   - Add interactivity (hover, click, drag)
   - Create smooth transitions

4. **Add UI Controls**
   - Implement filtering system
   - Add search functionality
   - Create detail panels

5. **Optimize Performance**
   - Virtualize large datasets
   - Implement lazy loading
   - Cache computed layouts

## 🎯 Key Features to Implement

### Must Have (MVP)
- [x] Parse all curriculum markdown files
- [ ] Display interactive node graph
- [ ] Show prerequisite connections
- [ ] Click node for details
- [ ] Filter by semester
- [ ] Basic search

### Should Have
- [ ] Multiple view modes (graph/timeline/tree)
- [ ] Animated transitions
- [ ] Export as image
- [ ] Responsive design
- [ ] Keyboard navigation
- [ ] Breadcrumb navigation

### Nice to Have
- [ ] 3D visualization option
- [ ] Learning path recommendations
- [ ] Progress tracking
- [ ] Print-friendly view
- [ ] Dark/light theme toggle
- [ ] Shareable links to specific views

## 💻 Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Lint code
npm run lint

# Type check
npm run type-check
```

## 📈 Performance Targets
- Initial load: < 2 seconds
- Graph rendering: < 500ms for 500 nodes
- Smooth interactions: 60 FPS
- Mobile responsive
- Accessibility: WCAG 2.1 AA compliant

## 🚀 Deployment
- Build optimized production bundle
- Deploy to GitHub Pages or Netlify
- Enable caching for static assets
- Configure CDN for assets

## 📝 Notes
- Keep the original markdown files unchanged
- Focus on clean, intuitive visualization
- Prioritize user experience and performance
- Make the graph beautiful and engaging
- Ensure mobile responsiveness

## 🔍 Testing Checklist
- [ ] All markdown files parse correctly
- [ ] Graph renders with all nodes and edges
- [ ] Interactions work smoothly
- [ ] Filters apply correctly
- [ ] Search returns accurate results
- [ ] Responsive on mobile devices
- [ ] No console errors
- [ ] Performance meets targets

## 📚 Resources
- D3.js documentation: https://d3js.org/
- Cytoscape.js: https://js.cytoscape.org/
- Force-directed graphs: https://observablehq.com/@d3/force-directed-graph
- React + D3 integration patterns
- Graph visualization best practices