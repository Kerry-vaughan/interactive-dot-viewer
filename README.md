# Interactive DOT Viewer

A web-based interactive visualization tool for Graphviz DOT files that allows you to explore graph relationships by clicking on nodes to highlight connected edges.

## Quick Start

### Option 1: Python Server (Recommended)

1. **Start the server:**
   ```bash
   python server.py
   ```
   
   Or on Windows, double-click: `start-server.bat`

2. **Open your browser:**
   Navigate to: http://localhost:8000

### Option 2: Alternative Servers

If you don't have Python, you can use any of these alternatives:

**Node.js (if you have it installed):**
```bash
npx http-server . -p 8000 --cors
```

**PHP (if you have it installed):**
```bash
php -S localhost:8000
```

**VS Code Live Server Extension:**
- Install the "Live Server" extension
- Right-click on `index.html` and select "Open with Live Server"

## Features

- ✅ **DOT File Rendering**: Displays your call graph with preserved styling
- 🔄 **Interactive Nodes**: Click nodes to highlight connected edges (coming soon)
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🚀 **Local Hosting**: No internet connection required

## File Structure

```
interactive-dot-viewer/
├── index.html              # Main HTML page
├── styles.css              # Styling and layout
├── app.js                  # JavaScript application logic
├── server.py               # Python HTTP server
├── start-server.bat        # Windows batch file
├── Call graph unconnected boxes removed consolidated.dot  # Your DOT file
└── README.md               # This file
```

## Troubleshooting

### Server Won't Start
- **Port in use**: Try a different port: `python server.py 8001`
- **Python not found**: Install Python from https://python.org
- **Permission denied**: Run as administrator (Windows) or with sudo (Mac/Linux)

### Graph Not Loading
- Check browser console (F12) for error messages
- Ensure the DOT file is in the same directory as index.html
- Try refreshing the page (Ctrl+F5 or Cmd+Shift+R)

### Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge) are recommended
- Internet Explorer is not supported

## Development Status

This is an active development project. Current implementation status:

- ✅ Basic project structure
- ✅ DOT file rendering with d3-graphviz
- ✅ Local server setup
- 🔄 Interactive node clicking (in progress)
- 🔄 Edge highlighting (in progress)
- 🔄 State management (planned)

## Technical Details

- **Rendering**: Uses d3-graphviz library for DOT-to-SVG conversion
- **Interactivity**: Pure JavaScript with DOM manipulation
- **Styling**: CSS3 with responsive design
- **Server**: Simple Python HTTP server with CORS support