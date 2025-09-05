/**
 * Interactive DOT Viewer
 * Main application module for rendering and interacting with DOT graphs
 */

class InteractiveDotViewer {
    constructor() {
        this.graphContainer = document.getElementById('graph');
        this.loadingElement = document.getElementById('loading');
        this.errorElement = document.getElementById('error');
        
        // State management
        this.currentGraph = null;
        this.connectionMap = new Map();
        this.selectedNode = null;
        this.lastClickTime = 0;
        this.clickDebounceMs = 100;
        
        // Expansion state
        this.expansionConfig = null;
        this.expandedNodes = new Set();
        this.originalDotContent = null;
        
        // Initialize the application
        this.init();
    }
    
    /**
     * Initialize the application
     */
    async init() {
        try {
            console.log('Initializing Interactive DOT Viewer...');
            this.showLoading();
            
            // Wait for d3-graphviz to be available
            await this.waitForLibraries();
            
            // Load expansion configuration
            await this.loadExpansionConfig();
            
            // Load and render the DOT file
            await this.loadDotFile();
            
        } catch (error) {
            this.showError('Failed to initialize application: ' + error.message);
        }
    }
    
    /**
     * Wait for required libraries to load
     */
    async waitForLibraries() {
        return new Promise((resolve, reject) => {
            let attempts = 0;
            const maxAttempts = 50;
            
            const checkLibraries = () => {
                attempts++;
                if (typeof Viz !== 'undefined') {
                    resolve();
                } else if (attempts >= maxAttempts) {
                    reject(new Error('Viz.js library failed to load'));
                } else {
                    setTimeout(checkLibraries, 100);
                }
            };
            
            checkLibraries();
        });
    }
    
    /**
     * Show loading state
     */
    showLoading() {
        this.loadingElement.classList.remove('hidden');
        this.errorElement.classList.add('hidden');
        this.graphContainer.innerHTML = '';
    }
    
    /**
     * Show error message
     */
    showError(message) {
        this.loadingElement.classList.add('hidden');
        this.errorElement.textContent = message;
        this.errorElement.classList.remove('hidden');
    }
    
    /**
     * Show informational message in the graph container
     */
    showMessage(message) {
        this.loadingElement.classList.add('hidden');
        this.errorElement.classList.add('hidden');
        this.graphContainer.innerHTML = `
            <div style="
                display: flex; 
                justify-content: center; 
                align-items: center; 
                height: 400px; 
                font-size: 1.1rem; 
                color: #27ae60;
                text-align: center;
            ">
                ${message}
            </div>
        `;
    }
    
    /**
     * Load and render DOT file
     */
    async loadDotFile(dotContent = null) {
        try {
            let dotFileContent;
            
            if (dotContent) {
                dotFileContent = dotContent;
            } else {
                // Load the DOT file from the server
                dotFileContent = await this.fetchDotFile();
            }
            
            // Render the DOT content
            await this.renderGraph(dotFileContent);
            
        } catch (error) {
            this.showError('Failed to load DOT file: ' + error.message);
        }
    }
    
    /**
     * Load expansion configuration
     */
    async loadExpansionConfig() {
        try {
            const response = await fetch('expansion-config.json');
            if (response.ok) {
                this.expansionConfig = await response.json();
                console.log('Expansion config loaded:', this.expansionConfig);
            } else {
                console.warn('No expansion config found, expandable features disabled');
            }
        } catch (error) {
            console.warn('Could not load expansion config:', error.message);
        }
    }
    
    /**
     * Fetch DOT file content
     */
    async fetchDotFile() {
        try {
            const response = await fetch('Call graph unconnected boxes removed consolidated.dot');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.text();
        } catch (error) {
            // Fallback: embed the DOT content directly for now
            console.warn('Could not fetch DOT file, using embedded content');
            return this.getEmbeddedDotContent();
        }
    }
    
    /**
     * Get embedded DOT content as fallback
     */
    getEmbeddedDotContent() {
        return `digraph CallGraph {
    compound=true;
    rankdir=TB;
    node [shape=box, style=rounded];
    edge [color=blue];
    ranksep=1
    splines=polyline;

    // Node Definitions
    "___OOS_scheduler_src_utils_config_ts" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Configuration Settings</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Manages the app's settings.</FONT></TD></TR>
    </TABLE>
    >];
    "___OOS_scheduler_src_utils_database_ts" [shape=cylinder label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Database Connection</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Connects to the database.</FONT></TD></TR>
    </TABLE>
    >];
    "___OOS_scheduler_src_utils_database_operations_ts" [shape=cylinder label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Database Operations</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Performs database actions.</FONT></TD></TR>
    </TABLE>
    >];
    "___OOS_scheduler_src_services_InventoryMonitoringService_ts" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Inventory Monitoring Service</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Monitors inventory levels.</FONT></TD></TR>
    </TABLE>
    >];
    "___OOS_scheduler_src_utils_google_sheets_ts" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Google Sheets</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Makes requests to Google Sheets.</FONT></TD></TR>
    </TABLE>
    >];
    "___OOS_scheduler_src_services_CorrelationManager_ts" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Correlation Manager</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Manages item correlation.</FONT></TD></TR>
    </TABLE>
    >];
    "___OOS_scheduler_src_services_NotificationManager_ts" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Notification Manager</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Manages system notifications.</FONT></TD></TR>
    </TABLE>
    >];
    "___OOS_scheduler_src_services_SchedulerService_ts" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Scheduler Service</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Schedules tasks to run automatically.</FONT></TD></TR>
    </TABLE>
    >];
    "___OOS_scheduler_src_index_ts" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Main Program</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Starts the app.</FONT></TD></TR>
    </TABLE>
    >];
    "Amazon" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Amazon</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Gets Amazon data</FONT></TD></TR>
    </TABLE>
    >];
    "eBay" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>eBay</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Gets eBay data</FONT></TD></TR>
    </TABLE>
    >];
    "One-off programs" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>One-off programs</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Executes parts of the program once.</FONT></TD></TR>
    <TR><TD><FONT POINT-SIZE="16" COLOR="red">⚠</FONT></TD></TR>
    </TABLE>
    >];
    "Prefixes" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>Prefixes</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Defined and manages prefixes</FONT></TD></TR>
    </TABLE>
    >];
    "System health and stability" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>System health and stability</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">Adapts to failures of external systems</FONT></TD></TR>
    </TABLE>
    >];

    // Subgraph for External Services
    subgraph cluster_External {
        label = <<b>External</b>>;
        style=dashed;
        color=gray;
        node [color=white];

        "Amazon";
        "eBay";
        "___OOS_scheduler_src_utils_google_sheets_ts";
        "___OOS_scheduler_src_utils_database_ts";
    }

    // Edge Definitions
    "Amazon" -> "___OOS_scheduler_src_utils_config_ts" [arrowhead=normal];
    "___OOS_scheduler_src_utils_database_ts" -> "___OOS_scheduler_src_utils_config_ts" [arrowhead=normal];
    "___OOS_scheduler_src_services_InventoryMonitoringService_ts" -> "Amazon" [arrowhead=normal];
    "___OOS_scheduler_src_services_InventoryMonitoringService_ts" -> "___OOS_scheduler_src_utils_database_operations_ts" [arrowhead=normal];
    "___OOS_scheduler_src_utils_google_sheets_ts" -> "___OOS_scheduler_src_utils_config_ts" [arrowhead=normal];
    "Prefixes" -> "___OOS_scheduler_src_utils_database_operations_ts" [arrowhead=normal];
    "___OOS_scheduler_src_services_CorrelationManager_ts" -> "___OOS_scheduler_src_utils_config_ts" [arrowhead=normal];
    "___OOS_scheduler_src_services_CorrelationManager_ts" -> "___OOS_scheduler_src_utils_google_sheets_ts" [arrowhead=normal];
    "___OOS_scheduler_src_services_CorrelationManager_ts" -> "Prefixes" [arrowhead=normal];
    "___OOS_scheduler_src_services_CorrelationManager_ts" -> "___OOS_scheduler_src_utils_database_operations_ts" [arrowhead=normal];
    "___OOS_scheduler_src_services_SchedulerService_ts" -> "___OOS_scheduler_src_services_NotificationManager_ts" [arrowhead=normal];
    "___OOS_scheduler_src_services_SchedulerService_ts" -> "___OOS_scheduler_src_services_CorrelationManager_ts" [arrowhead=normal];
    "___OOS_scheduler_src_services_SchedulerService_ts" -> "___OOS_scheduler_src_services_InventoryMonitoringService_ts" [arrowhead=normal];
    "___OOS_scheduler_src_services_SchedulerService_ts" -> "___OOS_scheduler_src_utils_database_operations_ts" [arrowhead=normal];
    "___OOS_scheduler_src_services_SchedulerService_ts" -> "eBay" [arrowhead=normal];
    "___OOS_scheduler_src_services_SchedulerService_ts" -> "Prefixes" [arrowhead=normal];
    "System health and stability" -> "___OOS_scheduler_src_utils_database_ts" [arrowhead=normal];
    "System health and stability" -> "___OOS_scheduler_src_utils_google_sheets_ts" [arrowhead=normal];
    "System health and stability" -> "eBay" [arrowhead=normal];
    "System health and stability" -> "Amazon" [arrowhead=normal];
    "System health and stability" -> "___OOS_scheduler_src_utils_database_operations_ts" [arrowhead=normal];
    "___OOS_scheduler_src_index_ts" -> "___OOS_scheduler_src_utils_config_ts" [arrowhead=normal];
    "___OOS_scheduler_src_index_ts" -> "___OOS_scheduler_src_services_SchedulerService_ts" [arrowhead=normal];
}`;
    }
    
    /**
     * Render the graph using Viz.js
     */
    async renderGraph(dotContent) {
        try {
            // Validate DOT content
            if (!dotContent || typeof dotContent !== 'string' || dotContent.trim().length === 0) {
                throw new Error('Invalid or empty DOT content');
            }
            
            this.loadingElement.classList.add('hidden');
            this.errorElement.classList.add('hidden');
            
            // Clean up existing tooltips
            this.cleanupTooltips();
            
            // Clear the graph container
            this.graphContainer.innerHTML = '';
            
            // Show loading for large graphs
            if (dotContent.length > 10000) {
                this.showMessage('Rendering large graph, please wait...');
                // Allow UI to update
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            
            // Create Viz.js instance
            const viz = new Viz();
            
            // Render the DOT content to SVG
            const svgString = await viz.renderString(dotContent, {
                format: 'svg',
                engine: 'dot'
            });
            
            // Validate SVG output
            if (!svgString || !svgString.includes('<svg')) {
                throw new Error('Invalid SVG output from Viz.js');
            }
            
            // Insert the SVG into the container
            this.graphContainer.innerHTML = svgString;
            
            console.log('Graph rendered successfully');
            
            // Store the current graph for later use
            this.currentGraph = dotContent;
            if (!this.originalDotContent) {
                this.originalDotContent = dotContent;
            }
            
            // Build connection map after rendering
            this.buildConnectionMap();
            
            // Add expansion icons to expandable nodes
            this.addExpansionIcons();
            
            // Add warning tooltips
            this.addWarningTooltips();
            
            // Attach click handlers to nodes
            this.attachClickHandlers();
            
        } catch (error) {
            console.error('Rendering error:', error);
            
            // Provide specific error messages
            let errorMessage = 'Failed to render graph';
            if (error.message.includes('syntax')) {
                errorMessage = 'DOT file contains syntax errors';
            } else if (error.message.includes('memory') || error.message.includes('size')) {
                errorMessage = 'Graph is too large to render';
            } else if (error.message.includes('network') || error.message.includes('fetch')) {
                errorMessage = 'Could not load DOT file from server';
            } else if (error.message) {
                errorMessage += ': ' + error.message;
            }
            
            this.showError(errorMessage);
            
            // Fallback: try to show raw DOT content
            this.showDotContentFallback(dotContent);
        }
    }
    
    /**
     * Show DOT content as fallback when rendering fails
     */
    showDotContentFallback(dotContent) {
        if (dotContent && typeof dotContent === 'string') {
            this.graphContainer.innerHTML = `
                <div style="
                    padding: 20px;
                    background: #f8f9fa;
                    border: 1px solid #dee2e6;
                    border-radius: 4px;
                    margin-top: 20px;
                ">
                    <h3 style="margin-top: 0; color: #495057;">DOT File Content:</h3>
                    <pre style="
                        background: white;
                        padding: 15px;
                        border: 1px solid #ced4da;
                        border-radius: 4px;
                        overflow: auto;
                        max-height: 400px;
                        font-family: 'Courier New', monospace;
                        font-size: 12px;
                        line-height: 1.4;
                    ">${dotContent}</pre>
                </div>
            `;
        }
    }
    
    /**
     * Parse SVG and build connection map
     */
    buildConnectionMap() {
        try {
            console.log('Building connection map...');
            
            // Clear existing connection map
            this.connectionMap.clear();
            
            // Get the SVG element
            const svg = this.graphContainer.querySelector('svg');
            if (!svg) {
                console.warn('No SVG found for connection mapping');
                return;
            }
            
            // Extract nodes and edges from SVG
            const nodes = this.extractNodes(svg);
            const edges = this.extractEdges(svg);
            
            // Build the connection relationships
            this.buildNodeEdgeRelationships(nodes, edges);
            
            console.log(`Connection map built: ${nodes.length} nodes, ${edges.length} edges`);
            console.log('Connection map:', this.connectionMap);
            
        } catch (error) {
            console.error('Error building connection map:', error);
        }
    }
    
    /**
     * Extract node information from SVG
     */
    extractNodes(svg) {
        const nodes = [];
        const nodeElements = svg.querySelectorAll('g.node');
        
        nodeElements.forEach((nodeElement, index) => {
            // Get node title (contains the node ID)
            const titleElement = nodeElement.querySelector('title');
            const nodeId = titleElement ? titleElement.textContent.trim() : `node_${index}`;
            
            // Get node label from text elements
            const textElements = nodeElement.querySelectorAll('text');
            let label = nodeId;
            if (textElements.length > 0) {
                // Try to get the main label (usually the first bold text)
                const boldText = nodeElement.querySelector('text tspan[font-weight="bold"]');
                if (boldText) {
                    label = boldText.textContent.trim();
                } else if (textElements[0]) {
                    label = textElements[0].textContent.trim();
                }
            }
            
            const nodeData = {
                id: nodeId,
                element: nodeElement,
                label: label,
                incoming: [],
                outgoing: []
            };
            
            nodes.push(nodeData);
            
            // Initialize connection map entry
            this.connectionMap.set(nodeId, {
                node: nodeData,
                incoming: [],
                outgoing: []
            });
        });
        
        return nodes;
    }
    
    /**
     * Extract edge information from SVG
     */
    extractEdges(svg) {
        const edges = [];
        const edgeElements = svg.querySelectorAll('g.edge');
        
        edgeElements.forEach((edgeElement, index) => {
            // Get edge title (contains source->target information)
            const titleElement = edgeElement.querySelector('title');
            let sourceId = null;
            let targetId = null;
            let edgeId = `edge_${index}`;
            
            if (titleElement) {
                const titleText = titleElement.textContent.trim();
                edgeId = titleText;
                
                // Parse "source->target" format
                const arrowMatch = titleText.match(/^(.+?)\s*->\s*(.+)$/);
                if (arrowMatch) {
                    sourceId = arrowMatch[1].trim();
                    targetId = arrowMatch[2].trim();
                }
            }
            
            const edgeData = {
                id: edgeId,
                element: edgeElement,
                source: sourceId,
                target: targetId,
                isHighlighted: false
            };
            
            edges.push(edgeData);
        });
        
        return edges;
    }
    
    /**
     * Build relationships between nodes and edges
     */
    buildNodeEdgeRelationships(nodes, edges) {
        edges.forEach(edge => {
            if (edge.source && edge.target) {
                // Add edge to source node's outgoing connections
                const sourceConnection = this.connectionMap.get(edge.source);
                if (sourceConnection) {
                    sourceConnection.outgoing.push(edge);
                    sourceConnection.node.outgoing.push(edge.id);
                }
                
                // Add edge to target node's incoming connections
                const targetConnection = this.connectionMap.get(edge.target);
                if (targetConnection) {
                    targetConnection.incoming.push(edge);
                    targetConnection.node.incoming.push(edge.id);
                }
            }
        });
    }
    
    /**
     * Add expansion icons to expandable nodes
     */
    addExpansionIcons() {
        if (!this.expansionConfig) return;
        
        try {
            console.log('Adding expansion icons...');
            
            Object.keys(this.expansionConfig.expandableNodes).forEach(nodeId => {
                if (this.expandedNodes.has(nodeId)) {
                    // For expanded nodes, look for the cluster
                    this.addExpansionIconToCluster(nodeId);
                } else {
                    // For collapsed nodes, look for the original node
                    const connection = this.connectionMap.get(nodeId);
                    if (connection && connection.node.element) {
                        this.addExpansionIcon(connection.node.element, nodeId);
                    }
                }
            });
            
        } catch (error) {
            console.error('Error adding expansion icons:', error);
        }
    }
    
    /**
     * Add expansion icon to a cluster (for expanded nodes)
     */
    addExpansionIconToCluster(nodeId) {
        try {
            const svg = this.graphContainer.querySelector('svg');
            if (!svg) return;
            
            // Look for the cluster by its expected name
            const clusterName = `cluster_${nodeId.replace(/[^a-zA-Z0-9]/g, '_')}`;
            const clusterElements = svg.querySelectorAll('g.cluster');
            
            let clusterElement = null;
            clusterElements.forEach(cluster => {
                const titleElement = cluster.querySelector('title');
                if (titleElement && titleElement.textContent.includes(clusterName)) {
                    clusterElement = cluster;
                }
            });
            
            if (!clusterElement) {
                console.warn(`Could not find cluster for expanded node: ${nodeId}`);
                return;
            }
            
            // Find the cluster's text label element to position the icon near it
            const textElement = clusterElement.querySelector('text');
            if (!textElement) {
                console.warn(`Could not find text element in cluster for: ${nodeId}`);
                return;
            }
            
            // Get the text element's bounding box for positioning
            const textBBox = textElement.getBBox();
            
            // Create expansion icon group
            const iconGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            iconGroup.classList.add('expansion-icon', 'expanded');
            iconGroup.style.cursor = 'pointer';
            
            // Position next to the cluster label
            const iconSize = 16;
            const iconX = textBBox.x + textBBox.width + 10;
            const iconY = textBBox.y + textBBox.height / 2 - iconSize / 2;
            
            // Create background circle (red for expanded state)
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', iconX + iconSize/2);
            circle.setAttribute('cy', iconY + iconSize/2);
            circle.setAttribute('r', iconSize/2);
            circle.setAttribute('fill', '#e74c3c');
            circle.setAttribute('stroke', 'white');
            circle.setAttribute('stroke-width', '2');
            
            // Create minus symbol
            const symbol = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            symbol.setAttribute('x', iconX + iconSize/2);
            symbol.setAttribute('y', iconY + iconSize/2 + 4);
            symbol.setAttribute('text-anchor', 'middle');
            symbol.setAttribute('fill', 'white');
            symbol.setAttribute('font-family', 'Arial, sans-serif');
            symbol.setAttribute('font-size', '12');
            symbol.setAttribute('font-weight', 'bold');
            symbol.textContent = '−';
            
            iconGroup.appendChild(circle);
            iconGroup.appendChild(symbol);
            
            // Add click handler for collapse
            iconGroup.addEventListener('click', (event) => {
                event.stopPropagation();
                this.toggleNodeExpansion(nodeId);
            });
            
            // Add hover effects
            iconGroup.addEventListener('mouseenter', () => {
                circle.setAttribute('fill', '#c0392b');
            });
            
            iconGroup.addEventListener('mouseleave', () => {
                circle.setAttribute('fill', '#e74c3c');
            });
            
            // Insert the icon into the cluster
            clusterElement.appendChild(iconGroup);
            
        } catch (error) {
            console.error('Error adding expansion icon to cluster:', error);
        }
    }

    /**
     * Add expansion icon to a specific node
     */
    addExpansionIcon(nodeElement, nodeId) {
        // Find the node's bounding box
        const bbox = nodeElement.getBBox();
        
        // Create expansion icon group
        const iconGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        iconGroup.classList.add('expansion-icon');
        if (this.expandedNodes.has(nodeId)) {
            iconGroup.classList.add('expanded');
        }
        iconGroup.style.cursor = 'pointer';
        
        // Position in top-right corner
        const iconSize = 16;
        const iconX = bbox.x + bbox.width - iconSize - 4;
        const iconY = bbox.y + 4;
        
        // Create background circle
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', iconX + iconSize/2);
        circle.setAttribute('cy', iconY + iconSize/2);
        circle.setAttribute('r', iconSize/2);
        circle.setAttribute('fill', this.expandedNodes.has(nodeId) ? '#e74c3c' : '#3498db');
        circle.setAttribute('stroke', 'white');
        circle.setAttribute('stroke-width', '2');
        
        // Create icon symbol (+ or -)
        const symbol = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        symbol.setAttribute('x', iconX + iconSize/2);
        symbol.setAttribute('y', iconY + iconSize/2 + 4);
        symbol.setAttribute('text-anchor', 'middle');
        symbol.setAttribute('fill', 'white');
        symbol.setAttribute('font-family', 'Arial, sans-serif');
        symbol.setAttribute('font-size', '12');
        symbol.setAttribute('font-weight', 'bold');
        symbol.textContent = this.expandedNodes.has(nodeId) ? '−' : '+';
        
        iconGroup.appendChild(circle);
        iconGroup.appendChild(symbol);
        
        // Add click handler for expansion
        iconGroup.addEventListener('click', (event) => {
            event.stopPropagation();
            this.toggleNodeExpansion(nodeId);
        });
        
        // Add hover effects
        iconGroup.addEventListener('mouseenter', () => {
            const isExpanded = this.expandedNodes.has(nodeId);
            circle.setAttribute('fill', isExpanded ? '#c0392b' : '#2980b9');
        });
        
        iconGroup.addEventListener('mouseleave', () => {
            const isExpanded = this.expandedNodes.has(nodeId);
            circle.setAttribute('fill', isExpanded ? '#e74c3c' : '#3498db');
        });
        
        // Insert the icon into the SVG
        nodeElement.appendChild(iconGroup);
    }
    
    /**
     * Add warning tooltips to nodes with warning indicators
     */
    addWarningTooltips() {
        try {
            console.log('Adding warning tooltips...');
            
            const svg = this.graphContainer.querySelector('svg');
            if (!svg) return;
            
            // Find all warning indicators (⚠ symbols)
            const warningElements = svg.querySelectorAll('text');
            
            warningElements.forEach(textElement => {
                if (textElement.textContent && textElement.textContent.includes('⚠')) {
                    this.addTooltipToWarningElement(textElement);
                }
            });
            
        } catch (error) {
            console.error('Error adding warning tooltips:', error);
        }
    }
    
    /**
     * Add tooltip to a specific warning element
     */
    addTooltipToWarningElement(warningElement) {
        try {
            // Create tooltip element
            const tooltip = document.createElement('div');
            tooltip.className = 'warning-tooltip';
            tooltip.textContent = 'duplicate code detected';
            tooltip.style.cssText = `
                position: absolute;
                background: #2c3e50;
                color: white;
                padding: 8px 12px;
                border-radius: 4px;
                font-size: 12px;
                font-family: Arial, sans-serif;
                white-space: nowrap;
                z-index: 1000;
                pointer-events: none;
                opacity: 0;
                transition: opacity 0.2s ease;
                box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            `;
            
            // Add tooltip to document body
            document.body.appendChild(tooltip);
            
            // Add hover event listeners to the warning element
            warningElement.addEventListener('mouseenter', (event) => {
                const rect = warningElement.getBoundingClientRect();
                const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
                const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
                
                // Position tooltip above the warning symbol
                tooltip.style.left = (rect.left + scrollLeft + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
                tooltip.style.top = (rect.top + scrollTop - tooltip.offsetHeight - 8) + 'px';
                tooltip.style.opacity = '1';
            });
            
            warningElement.addEventListener('mouseleave', () => {
                tooltip.style.opacity = '0';
            });
            
            // Store reference to tooltip for cleanup
            warningElement._tooltip = tooltip;
            
        } catch (error) {
            console.error('Error adding tooltip to warning element:', error);
        }
    }
    
    /**
     * Clean up existing tooltips
     */
    cleanupTooltips() {
        try {
            // Remove all existing warning tooltips
            const existingTooltips = document.querySelectorAll('.warning-tooltip');
            existingTooltips.forEach(tooltip => {
                tooltip.remove();
            });
        } catch (error) {
            console.error('Error cleaning up tooltips:', error);
        }
    }
    
    /**
     * Handle fix duplicate code action
     */
    handleFixDuplicateCode() {
        try {
            console.log('Fix duplicate code action triggered');
            
            // For now, just show an alert - this can be expanded later
            alert('Fix duplicate code functionality would be implemented here.\n\nThis could:\n• Open a code editor\n• Show refactoring suggestions\n• Generate a pull request\n• Launch an automated fix process');
            
        } catch (error) {
            console.error('Error handling fix duplicate code:', error);
        }
    }
    
    /**
     * Toggle expansion state of a node
     */
    async toggleNodeExpansion(nodeId) {
        try {
            console.log(`Toggling expansion for: ${nodeId}`);
            
            if (this.expandedNodes.has(nodeId)) {
                // Collapse the node
                this.expandedNodes.delete(nodeId);
                console.log(`Collapsing: ${nodeId}`);
            } else {
                // Expand the node
                this.expandedNodes.add(nodeId);
                console.log(`Expanding: ${nodeId}`);
            }
            
            // Regenerate the graph with new expansion state
            await this.regenerateGraphWithExpansions();
            
        } catch (error) {
            console.error('Error toggling node expansion:', error);
        }
    }
    
    /**
     * Regenerate graph with current expansion states
     */
    async regenerateGraphWithExpansions() {
        try {
            let modifiedDotContent = this.originalDotContent;
            
            // Apply expansions
            this.expandedNodes.forEach(nodeId => {
                modifiedDotContent = this.expandNodeInDot(modifiedDotContent, nodeId);
            });
            
            // Re-render the graph
            await this.renderGraph(modifiedDotContent);
            
        } catch (error) {
            console.error('Error regenerating graph:', error);
        }
    }
    
    /**
     * Expand a node in DOT content
     */
    expandNodeInDot(dotContent, nodeId) {
        const config = this.expansionConfig.expandableNodes[nodeId];
        if (!config) return dotContent;
        
        // Find the node definition in DOT content and check for warning indicators
        const nodePattern = new RegExp(`"${nodeId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s*\\[([^\\]]+)\\];`, 'g');
        const nodeMatch = nodePattern.exec(dotContent);
        
        // Check if the original node has a warning indicator
        const hasWarningIndicator = nodeMatch && nodeMatch[1].includes('⚠');
        
        // Create expanded subgraph that tries to maintain similar positioning
        let expandedContent = `
    // Expanded content for ${nodeId}
    subgraph "cluster_${nodeId.replace(/[^a-zA-Z0-9]/g, '_')}" {
        label = "${config.expanded.layout.label || nodeId + ' (Expanded)'}";
        style = "dashed";
        color = "gray";
        
        // Create invisible anchor node to help with positioning
        "${nodeId}_anchor" [style=invis, width=0, height=0];
        
        // Expanded nodes
`;
        
        config.expanded.nodes.forEach((node, index) => {
            // Check if this node should receive the warning indicator
            const shouldHaveWarning = hasWarningIndicator && 
                (node.id === 'Inventory_Monitor' || node.label === 'Inventory Monitor');
            
            let nodeLabel = `        "${node.id}" [label=<
    <TABLE BORDER="0" CELLBORDER="0">
    <TR><TD><B>${node.label}</B></TD></TR>
    <TR><TD><FONT POINT-SIZE="12">${node.description}</FONT></TD></TR>`;
            
            // Add warning indicator if this node should have it
            if (shouldHaveWarning) {
                nodeLabel += `
    <TR><TD><FONT POINT-SIZE="16" COLOR="red">⚠</FONT></TD></TR>`;
            }
            
            nodeLabel += `
    </TABLE>
    >];\n`;
            
            expandedContent += nodeLabel;
        });
        
        // Add invisible edges to try to maintain relative positioning
        expandedContent += `        
        // Invisible positioning edges
        "${nodeId}_anchor" -> "${config.expanded.nodes[0].id}" [style=invis];
    }\n\n    // Expanded edges\n`;
        
        config.expanded.edges.forEach(edge => {
            expandedContent += `    "${edge.from}" -> "${edge.to}" [arrowhead=normal];\n`;
        });
        
        // Add constraint to try to keep the cluster in similar position
        expandedContent += `    
    // Try to maintain positioning relative to other nodes
    {rank=same; "${nodeId}_anchor"; "System health and stability";}
`;
        
        // Replace the original node with the expanded content
        return dotContent.replace(nodePattern, expandedContent);
    }
    
    /**
     * Attach click handlers for warning indicators
     */
    attachWarningClickHandlers() {
        try {
            const svg = this.graphContainer.querySelector('svg');
            if (!svg) return;
            
            // Find all text elements that contain warning symbols
            const textElements = svg.querySelectorAll('text');
            textElements.forEach(textElement => {
                if (textElement.textContent.includes('⚠')) {
                    // Make the warning symbol clickable
                    textElement.style.cursor = 'pointer';
                    textElement.addEventListener('click', (event) => {
                        event.stopPropagation();
                        this.handleWarningClick(textElement);
                    });
                    
                    // Add hover effect
                    textElement.addEventListener('mouseenter', () => {
                        textElement.style.opacity = '0.7';
                    });
                    
                    textElement.addEventListener('mouseleave', () => {
                        textElement.style.opacity = '1';
                    });
                }
            });
        } catch (error) {
            console.error('Error attaching warning click handlers:', error);
        }
    }
    
    /**
     * Handle warning indicator click
     */
    handleWarningClick(warningElement) {
        try {
            // Find the parent node of the warning
            const nodeElement = warningElement.closest('g.node');
            if (!nodeElement) return;
            
            // Get the node ID from the title element
            const titleElement = nodeElement.querySelector('title');
            const nodeId = titleElement ? titleElement.textContent.trim() : null;
            
            if (nodeId === 'Inventory_Monitor') {
                this.showInventoryMonitorWarning();
            }
        } catch (error) {
            console.error('Error handling warning click:', error);
        }
    }
    
    /**
     * Show warning notification and draw dotted edge for Inventory Monitor
     */
    showInventoryMonitorWarning() {
        try {
            // Draw red dotted edge from Inventory Monitor to Inventory Monitoring Service
            this.drawWarningEdge('Inventory_Monitor', '___OOS_scheduler_src_services_InventoryMonitoringService_ts');
            
            // Show notification
            this.showNotification(
                'Code Duplication Warning',
                `The two files, InventoryMonitor.ts and InventoryMonitoringService.ts, define classes that are nearly identical in functionality. Both are designed to:

• Schedule and run inventory checks using node-cron.
• Orchestrate the process of fetching all monitored ASINs from the database.
• Process inventory changes and detect out-of-stock transitions.
• Interact with AmazonInventoryService and DatabaseOperations.

Increased Bug Surface Area: With two versions of the same logic, there's a higher chance of bugs. A fix might be applied to one file but not the other, or a bug might exist in one file that has been fixed in the other.`,
                'warning'
            );
        } catch (error) {
            console.error('Error showing inventory monitor warning:', error);
        }
    }
    
    /**
     * Draw a warning edge between two nodes
     */
    drawWarningEdge(fromNodeId, toNodeId) {
        try {
            const svg = this.graphContainer.querySelector('svg');
            if (!svg) return;
            
            // Find the nodes
            const fromNode = this.findNodeElement(fromNodeId);
            const toNode = this.findNodeElement(toNodeId);
            
            if (!fromNode || !toNode) {
                console.warn(`Could not find nodes for warning edge: ${fromNodeId} -> ${toNodeId}`);
                return;
            }
            
            // Get node positions
            const fromBBox = fromNode.getBBox();
            const toBBox = toNode.getBBox();
            
            // Calculate connection points
            const fromX = fromBBox.x + fromBBox.width / 2;
            const fromY = fromBBox.y + fromBBox.height;
            const toX = toBBox.x + toBBox.width / 2;
            const toY = toBBox.y;
            
            // Create warning edge group
            const edgeGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            edgeGroup.classList.add('warning-edge');
            
            // Create the path
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            const pathData = `M ${fromX} ${fromY} Q ${(fromX + toX) / 2} ${(fromY + toY) / 2 - 50} ${toX} ${toY}`;
            path.setAttribute('d', pathData);
            path.setAttribute('stroke', '#e74c3c');
            path.setAttribute('stroke-width', '3');
            path.setAttribute('stroke-dasharray', '10,5');
            path.setAttribute('fill', 'none');
            path.setAttribute('marker-end', 'url(#warningArrow)');
            
            // Create arrow marker if it doesn't exist
            this.createWarningArrowMarker(svg);
            
            edgeGroup.appendChild(path);
            
            // Insert the edge at the beginning so it appears behind nodes
            svg.insertBefore(edgeGroup, svg.firstChild);
            
            // Store reference for potential cleanup
            this.warningEdge = edgeGroup;
            
        } catch (error) {
            console.error('Error drawing warning edge:', error);
        }
    }
    
    /**
     * Create arrow marker for warning edges
     */
    createWarningArrowMarker(svg) {
        try {
            // Check if marker already exists
            if (svg.querySelector('#warningArrow')) return;
            
            // Create defs element if it doesn't exist
            let defs = svg.querySelector('defs');
            if (!defs) {
                defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
                svg.insertBefore(defs, svg.firstChild);
            }
            
            // Create marker
            const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
            marker.setAttribute('id', 'warningArrow');
            marker.setAttribute('markerWidth', '10');
            marker.setAttribute('markerHeight', '10');
            marker.setAttribute('refX', '9');
            marker.setAttribute('refY', '3');
            marker.setAttribute('orient', 'auto');
            marker.setAttribute('markerUnits', 'strokeWidth');
            
            // Create arrow path
            const arrowPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            arrowPath.setAttribute('d', 'M0,0 L0,6 L9,3 z');
            arrowPath.setAttribute('fill', '#e74c3c');
            
            marker.appendChild(arrowPath);
            defs.appendChild(marker);
            
        } catch (error) {
            console.error('Error creating warning arrow marker:', error);
        }
    }
    
    /**
     * Find node element by ID
     */
    findNodeElement(nodeId) {
        try {
            const svg = this.graphContainer.querySelector('svg');
            if (!svg) return null;
            
            const nodeElements = svg.querySelectorAll('g.node');
            for (const nodeElement of nodeElements) {
                const titleElement = nodeElement.querySelector('title');
                if (titleElement && titleElement.textContent.trim() === nodeId) {
                    return nodeElement;
                }
            }
            return null;
        } catch (error) {
            console.error('Error finding node element:', error);
            return null;
        }
    }
    
    /**
     * Show notification popup
     */
    showNotification(title, message, type = 'info') {
        try {
            // Remove existing notification
            const existingNotification = document.querySelector('.notification-popup');
            if (existingNotification) {
                existingNotification.remove();
            }
            
            // Create notification element
            const notification = document.createElement('div');
            notification.className = `notification-popup notification-${type}`;
            
            // Build notification content
            let notificationHTML = `
                <div class="notification-header">
                    <h3>${title}</h3>
                    <button class="notification-close">&times;</button>
                </div>
                <div class="notification-content">
                    <p>${message.replace(/\n/g, '<br>')}</p>
                </div>
            `;
            
            // Add Fix it button for warning notifications
            if (type === 'warning') {
                notificationHTML += `
                    <div class="notification-actions">
                        <button class="fix-it-button">Fix it</button>
                    </div>
                `;
            }
            
            notification.innerHTML = notificationHTML;
            
            // Add to document
            document.body.appendChild(notification);
            
            // Add close handler
            const closeButton = notification.querySelector('.notification-close');
            closeButton.addEventListener('click', () => {
                this.closeNotification();
            });
            
            // Add Fix it button handler if it exists
            const fixItButton = notification.querySelector('.fix-it-button');
            if (fixItButton) {
                fixItButton.addEventListener('click', () => {
                    this.handleFixDuplicateCode();
                });
            }
            
            // Auto-close after 10 seconds
            setTimeout(() => {
                if (document.contains(notification)) {
                    this.closeNotification();
                }
            }, 10000);
            
        } catch (error) {
            console.error('Error showing notification:', error);
        }
    }
    
    /**
     * Close notification and remove warning edge
     */
    closeNotification() {
        try {
            // Remove notification
            const notification = document.querySelector('.notification-popup');
            if (notification) {
                notification.remove();
            }
            
            // Remove warning edge
            if (this.warningEdge) {
                this.warningEdge.remove();
                this.warningEdge = null;
            }
        } catch (error) {
            console.error('Error closing notification:', error);
        }
    }

    /**
     * Attach click handlers to nodes
     */
    attachClickHandlers() {
        try {
            console.log('Attaching click handlers to nodes...');
            
            const svg = this.graphContainer.querySelector('svg');
            if (!svg) {
                console.warn('No SVG found for attaching click handlers');
                return;
            }
            
            // Add click handlers for warning indicators
            this.attachWarningClickHandlers();
            
            // Add click handlers to all nodes
            this.connectionMap.forEach((connection, nodeId) => {
                const nodeElement = connection.node.element;
                
                // Add cursor pointer style
                nodeElement.style.cursor = 'pointer';
                
                // Add click event listener
                nodeElement.addEventListener('click', (event) => {
                    event.stopPropagation();
                    this.handleNodeClick(nodeId);
                });
                
                // Add hover effects
                nodeElement.addEventListener('mouseenter', () => {
                    nodeElement.style.opacity = '0.8';
                });
                
                nodeElement.addEventListener('mouseleave', () => {
                    nodeElement.style.opacity = '1';
                });
            });
            
            // Add click handler to SVG background to reset selection
            svg.addEventListener('click', (event) => {
                if (event.target === svg || event.target.tagName === 'svg') {
                    this.resetHighlighting();
                }
            });
            
            console.log(`Click handlers attached to ${this.connectionMap.size} nodes`);
            
        } catch (error) {
            console.error('Error attaching click handlers:', error);
        }
    }
    
    /**
     * Handle node click events
     */
    handleNodeClick(nodeId) {
        // Debounce rapid clicks
        const now = Date.now();
        if (now - this.lastClickTime < this.clickDebounceMs) {
            return;
        }
        this.lastClickTime = now;
        
        console.log(`Node clicked: ${nodeId}`);
        
        // Check if this is an expandable node
        if (this.expansionConfig && this.expansionConfig.expandableNodes[nodeId]) {
            console.log(`Expandable node clicked: ${nodeId}`);
            this.toggleNodeExpansion(nodeId);
            return;
        }
        
        // Check if clicking the same node (toggle behavior)
        if (this.selectedNode === nodeId) {
            console.log('Same node clicked, deselecting...');
            this.resetHighlighting();
            return;
        }
        
        // Reset previous highlighting
        this.resetHighlighting();
        
        // Highlight connected edges for the clicked node
        this.highlightConnectedEdges(nodeId);
        
        // Update selected node
        this.selectedNode = nodeId;
        
        // Log connection info for debugging
        const connection = this.connectionMap.get(nodeId);
        if (connection) {
            console.log(`Selected: ${connection.node.label}`);
            console.log(`Incoming connections: ${connection.incoming.length}`);
            console.log(`Outgoing connections: ${connection.outgoing.length}`);
        }
    }
    
    /**
     * Highlight connected edges for a node
     */
    highlightConnectedEdges(nodeId) {
        try {
            const connection = this.connectionMap.get(nodeId);
            if (!connection) {
                console.warn(`No connection found for node: ${nodeId}`);
                return;
            }
            
            console.log(`Highlighting edges for node: ${nodeId} (${connection.node.label})`);
            
            let highlightedCount = 0;
            
            // Highlight incoming edges (upstream)
            connection.incoming.forEach(edge => {
                try {
                    this.highlightEdge(edge, 'incoming');
                    highlightedCount++;
                } catch (edgeError) {
                    console.warn('Failed to highlight incoming edge:', edge.id, edgeError);
                }
            });
            
            // Highlight outgoing edges (downstream)
            connection.outgoing.forEach(edge => {
                try {
                    this.highlightEdge(edge, 'outgoing');
                    highlightedCount++;
                } catch (edgeError) {
                    console.warn('Failed to highlight outgoing edge:', edge.id, edgeError);
                }
            });
            
            // Also highlight the selected node
            try {
                this.highlightNode(connection.node.element, true);
            } catch (nodeError) {
                console.warn('Failed to highlight node:', nodeId, nodeError);
            }
            
            console.log(`Highlighted ${highlightedCount} edges (${connection.incoming.length} incoming, ${connection.outgoing.length} outgoing)`);
            
        } catch (error) {
            console.error('Error highlighting connected edges:', error);
        }
    }
    
    /**
     * Highlight a single edge
     */
    highlightEdge(edge, direction) {
        const edgeElement = edge.element;
        
        // Add highlighted class
        edgeElement.classList.add('highlighted');
        
        // Apply direct styling for immediate effect
        const pathElements = edgeElement.querySelectorAll('path');
        const polygonElements = edgeElement.querySelectorAll('polygon');
        
        pathElements.forEach(path => {
            path.style.strokeWidth = '3px';
            path.style.stroke = '#e74c3c';
        });
        
        polygonElements.forEach(polygon => {
            polygon.style.fill = '#e74c3c';
            polygon.style.stroke = '#e74c3c';
        });
        
        // Mark as highlighted
        edge.isHighlighted = true;
    }
    
    /**
     * Highlight a node
     */
    highlightNode(nodeElement, isSelected) {
        if (isSelected) {
            nodeElement.style.opacity = '1';
            nodeElement.style.filter = 'drop-shadow(0 0 8px rgba(231, 76, 60, 0.6))';
        } else {
            nodeElement.style.opacity = '1';
            nodeElement.style.filter = 'none';
        }
    }
    
    /**
     * Reset all highlighting
     */
    resetHighlighting() {
        try {
            console.log('Resetting all highlighting...');
            
            const svg = this.graphContainer.querySelector('svg');
            if (!svg) return;
            
            // Reset all edges
            this.connectionMap.forEach(connection => {
                // Reset incoming edges
                connection.incoming.forEach(edge => {
                    this.resetEdge(edge);
                });
                
                // Reset outgoing edges
                connection.outgoing.forEach(edge => {
                    this.resetEdge(edge);
                });
                
                // Reset node highlighting
                this.highlightNode(connection.node.element, false);
            });
            
            // Clear selected node
            this.selectedNode = null;
            
        } catch (error) {
            console.error('Error resetting highlighting:', error);
        }
    }
    
    /**
     * Reset a single edge to default styling
     */
    resetEdge(edge) {
        const edgeElement = edge.element;
        
        // Remove highlighted class
        edgeElement.classList.remove('highlighted');
        
        // Reset direct styling
        const pathElements = edgeElement.querySelectorAll('path');
        const polygonElements = edgeElement.querySelectorAll('polygon');
        
        pathElements.forEach(path => {
            path.style.strokeWidth = '';
            path.style.stroke = '';
        });
        
        polygonElements.forEach(polygon => {
            polygon.style.fill = '';
            polygon.style.stroke = '';
        });
        
        // Mark as not highlighted
        edge.isHighlighted = false;
    }
    
    /**
     * Get connection info for a node (for debugging)
     */
    getNodeConnections(nodeId) {
        const connection = this.connectionMap.get(nodeId);
        if (connection) {
            return {
                node: connection.node.label,
                incoming: connection.incoming.map(edge => ({
                    from: edge.source,
                    id: edge.id
                })),
                outgoing: connection.outgoing.map(edge => ({
                    to: edge.target,
                    id: edge.id
                }))
            };
        }
        return null;
    }
    
    /**
     * List all available nodes (for debugging)
     */
    listNodes() {
        const nodes = [];
        this.connectionMap.forEach((connection, nodeId) => {
            nodes.push({
                id: nodeId,
                label: connection.node.label,
                incomingCount: connection.incoming.length,
                outgoingCount: connection.outgoing.length
            });
        });
        return nodes;
    }
    
    /**
     * Get current selection state
     */
    getSelectionState() {
        return {
            selectedNode: this.selectedNode,
            selectedNodeLabel: this.selectedNode ? this.connectionMap.get(this.selectedNode)?.node.label : null,
            totalNodes: this.connectionMap.size
        };
    }
    
    /**
     * Programmatically select a node (for testing)
     */
    selectNode(nodeId) {
        if (this.connectionMap.has(nodeId)) {
            this.handleNodeClick(nodeId);
            return true;
        }
        console.warn(`Node not found: ${nodeId}`);
        return false;
    }
    
    /**
     * Performance monitoring for large graphs
     */
    checkPerformance() {
        const nodeCount = this.connectionMap.size;
        const edgeCount = Array.from(this.connectionMap.values())
            .reduce((total, connection) => total + connection.outgoing.length, 0);
        
        const performance = {
            nodeCount,
            edgeCount,
            isLarge: nodeCount > 50 || edgeCount > 100,
            memoryUsage: this.connectionMap.size * 100 // rough estimate
        };
        
        if (performance.isLarge) {
            console.warn('Large graph detected:', performance);
        }
        
        return performance;
    }
    
    /**
     * Validate graph integrity
     */
    validateGraph() {
        const issues = [];
        
        this.connectionMap.forEach((connection, nodeId) => {
            // Check if node element still exists in DOM
            if (!document.contains(connection.node.element)) {
                issues.push(`Node element missing from DOM: ${nodeId}`);
            }
            
            // Check edges
            connection.outgoing.forEach(edge => {
                if (!document.contains(edge.element)) {
                    issues.push(`Edge element missing from DOM: ${edge.id}`);
                }
                if (!this.connectionMap.has(edge.target)) {
                    issues.push(`Edge target not found: ${edge.id} -> ${edge.target}`);
                }
            });
            
            connection.incoming.forEach(edge => {
                if (!this.connectionMap.has(edge.source)) {
                    issues.push(`Edge source not found: ${edge.source} -> ${edge.id}`);
                }
            });
        });
        
        if (issues.length > 0) {
            console.warn('Graph validation issues:', issues);
        }
        
        return issues;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dotViewer = new InteractiveDotViewer();
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = InteractiveDotViewer;
}