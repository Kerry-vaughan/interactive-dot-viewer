# Design Document

## Overview

The interactive DOT viewer will be a client-side web application that renders Graphviz DOT files using a JavaScript library and adds interactive functionality for exploring node relationships. The application will use Viz.js (a JavaScript port of Graphviz) to render the DOT file as SVG, then enhance the SVG with click handlers and dynamic styling to highlight connected edges.

## Architecture

The system follows a simple client-side architecture with three main layers:

1. **Presentation Layer**: HTML page with embedded SVG graph
2. **Interaction Layer**: JavaScript event handlers and DOM manipulation
3. **Rendering Layer**: Viz.js library for DOT-to-SVG conversion

```
┌─────────────────┐
│   HTML Page     │
├─────────────────┤
│ JavaScript      │
│ - Event handlers│
│ - Edge tracking │
│ - DOM updates   │
├─────────────────┤
│ Viz.js Library  │
│ - DOT parsing   │
│ - SVG rendering │
└─────────────────┘
```

## Components and Interfaces

### 1. DOT File Loader
- **Purpose**: Load and parse the DOT file content
- **Implementation**: Fetch API or embedded content in HTML
- **Input**: DOT file path or content string
- **Output**: Raw DOT content string

### 2. Graph Renderer
- **Purpose**: Convert DOT content to interactive SVG
- **Implementation**: Viz.js library
- **Input**: DOT content string
- **Output**: SVG DOM element with preserved styling

### 3. Interaction Manager
- **Purpose**: Handle node clicks and edge highlighting
- **Key Methods**:
  - `attachClickHandlers()`: Add click events to all nodes
  - `highlightConnectedEdges(nodeId)`: Bold upstream/downstream edges
  - `resetHighlighting()`: Clear all edge highlighting
  - `buildConnectionMap()`: Create node-to-edge mapping

### 4. Edge Connection Tracker
- **Purpose**: Map relationships between nodes and edges
- **Data Structure**: 
```javascript
{
  nodeId: {
    incoming: [edgeId1, edgeId2],
    outgoing: [edgeId3, edgeId4]
  }
}
```

## Data Models

### Node Model
```javascript
{
  id: string,           // Unique node identifier
  element: SVGElement,  // DOM reference
  label: string,        // Display text
  incoming: string[],   // IDs of incoming edges
  outgoing: string[]    // IDs of outgoing edges
}
```

### Edge Model
```javascript
{
  id: string,           // Unique edge identifier
  element: SVGElement,  // DOM reference
  source: string,       // Source node ID
  target: string,       // Target node ID
  isHighlighted: boolean
}
```

## Implementation Strategy

### Phase 1: Basic Rendering
1. Create HTML structure with container for graph
2. Integrate Viz.js library for DOT rendering
3. Load DOT file and render as SVG
4. Ensure all original styling is preserved

### Phase 2: Connection Analysis
1. Parse rendered SVG to identify nodes and edges
2. Build connection mapping between nodes and edges
3. Extract node IDs and edge relationships from SVG elements

### Phase 3: Interactive Features
1. Add click event listeners to all nodes
2. Implement edge highlighting logic
3. Add visual feedback for hover states
4. Handle click state management (reset previous, apply new)

### Technology Choices

**Viz.js Library**: 
- Pros: Direct Graphviz port, handles complex DOT syntax, produces high-quality SVG
- Cons: Larger file size, but acceptable for local use
- Alternative considered: D3.js (rejected due to complexity of DOT parsing)

**SVG Manipulation**:
- Direct DOM manipulation for performance
- CSS classes for styling changes
- Avoid heavy frameworks to keep it lightweight

**Local Server**:
- Simple HTTP server (Python, Node.js, or static file server)
- No backend processing needed - all logic client-side

## Error Handling

### DOT File Issues
- **Invalid DOT syntax**: Display error message with parsing details
- **Missing file**: Show file not found error with instructions
- **Large files**: Add loading indicator, consider performance warnings

### Rendering Issues
- **SVG generation failure**: Fallback to error message with DOT content display
- **Browser compatibility**: Graceful degradation for older browsers
- **Memory constraints**: Warning for very large graphs

### Interaction Issues
- **Missing node/edge elements**: Skip highlighting for invalid references
- **Event handler conflicts**: Use event delegation and proper cleanup
- **Performance degradation**: Debounce rapid clicks, optimize DOM queries

## Testing Strategy

### Unit Testing
- Connection mapping logic
- Edge highlighting functions
- DOT file parsing validation
- Event handler attachment/removal

### Integration Testing
- Full DOT-to-SVG-to-interactive workflow
- Cross-browser compatibility testing
- Performance testing with large graphs
- Mobile responsiveness testing

### Manual Testing Scenarios
1. Click various nodes and verify correct edge highlighting
2. Test rapid clicking and state management
3. Verify original DOT styling is preserved
4. Test with different DOT file structures
5. Validate local server setup and file loading

## Performance Considerations

- **Lazy loading**: Only attach event handlers after SVG is fully rendered
- **Efficient selectors**: Cache DOM queries and use specific selectors
- **Debouncing**: Prevent rapid-fire clicks from causing performance issues
- **Memory management**: Clean up event listeners when resetting state