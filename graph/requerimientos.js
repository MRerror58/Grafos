/**
 * Requerimientos Module (requerimientos.js) - Required functions for the discrete mathematics course.
 *
 * This file contains:
 * 1. A node search function that centers the camera on a found node.
 * 2. A function that detects if a graph is Simple or a Multigraph.
 * 3. A function that detects if a graph is Complete or Not complete.
 *
 * All functions are documented in plain English so they are easy to understand
 * for university students.
 */
const Requerimientos = (() => { //Note: this search the nothe what u wrote.

    // ===== 1. NODE SEARCH =====

    /**
     * Function: searchAndFocusNode
     * What does it receive?:
     *  - label (string): The label (name) the user typed in the search box.
     * What does it do?:
     *  1. Gets the current nodes and graph data from the Visualizer.
     *  2. Searches for a node whose label matches the input (case-insensitive).
     *  3. If found, moves the camera so the node is centered on screen.
     *  4. Shows the node details card positioned next to the search box.
     *  5. If not found, shows an error toast message.
     * What does it return?: Nothing.
     */
    function searchAndFocusNode(label) {//Note: this is for search a node and center the camera in it.
        // Get current state from the Visualizer module.
        const state = Visualizer.getState();
        if (!state.graphData) {
            showToast('No hay ningún grafo cargado', 'error');
            return;
        }

        // Clean up the search text (remove extra spaces, convert to lowercase).
        const searchLabel = label.trim().toLowerCase();
        if (searchLabel === '') {
            showToast('Escribe el nombre de un nodo', 'error');
            return;
        }

        // Search through all nodes for one whose label matches.
        // .find() returns the first match, or undefined if nothing matches.
        const foundNode = state.nodes.find(
            n => n.label.toLowerCase() === searchLabel
        );

        if (!foundNode) {
            showToast(`No se encontró el nodo "${label.trim()}"`, 'error');
            return;
        }

        // --- CENTER THE CAMERA ON THE FOUND NODE ---
        // To center a node on screen, we need to calculate the camera offset
        // so that the node's world coordinates appear at the middle of the canvas.
        const canvas = state.canvas;
        const ratio = GraphCanvas.getPixelRatio();
        const canvasWidth = canvas.width / ratio;
        const canvasHeight = canvas.height / ratio;

        // The formula: offset = (canvas center) - (node position * zoom level)
        // This places the node exactly in the center of the visible area.
        const newOffsetX = canvasWidth / 2 - foundNode.x * state.scale;
        const newOffsetY = canvasHeight / 2 - foundNode.y * state.scale;

        // Apply the new camera position through the Visualizer.
        Visualizer.setCamera(newOffsetX, newOffsetY, state.scale);

        // --- SHOW THE NODE DETAILS CARD NEXT TO THE SEARCH BOX ---
        // We position the card right next to the search box (top-left area),
        // because the professor asked for the information menu to appear beside it.
        const searchBox = document.getElementById('node-search-box');
        const canvasRect = canvas.getBoundingClientRect();

        let cardX, cardY;
        if (searchBox) {
            const searchRect = searchBox.getBoundingClientRect();
            // Place the card to the right of the search box.
            cardX = searchRect.right + 8;
            cardY = searchRect.top;
        } else {
            // Fallback: place near top-left of canvas.
            cardX = canvasRect.left + 20;
            cardY = canvasRect.top + 80;
        }

        // Call the existing showNodeDetails function from the Visualizer.
        Visualizer.showNodeDetails(foundNode, cardX, cardY);

        showToast(`Nodo "${foundNode.label}" encontrado`, 'success');
    }

    /**
     * Function: initSearchEvents
     * What does it do?: Connects the search input and button to the search logic.
     * This is called once during app initialization.
     * What does it return?: Nothing.
     */
    function initSearchEvents() {//Note: ejecute the search.
        const searchInput = document.getElementById('search-node-input');
        const searchBtn = document.getElementById('btn-search-node');

        if (!searchInput || !searchBtn) return;

        // When the user clicks the search button, run the search.
        searchBtn.addEventListener('click', () => {
            searchAndFocusNode(searchInput.value);
        });

        // When the user presses Enter in the search input, run the search too.
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                searchAndFocusNode(searchInput.value);
            }
        });
    }

    // ===== 2. SIMPLE vs MULTIGRAPH DETECTION =====

    /**
     * Function: detectGraphSimplicity
     *
     * What does it receive?
     *  - nodes (array): List of node objects in the graph.
     *  - edges (array): List of edge objects in the graph.
     *  - graphType (string): Either 'directed' or 'undirected'.
     *
     * What does it do?
     *  Checks whether a graph is SIMPLE or NOT SIMPLE by detecting:
     *    1. Self-loops: an edge whose source and destination are the same node.
     *       Example: A -> A
     *    2. Parallel edges (also called duplicate or multiple edges):
     *       two or more edges that connect the same pair of nodes.
     *
     *  Rules:
     *    - In directed graphs, A -> B and B -> A are different edges.
     *    - In undirected graphs, A-B and B-A are the same edge.
     *
     *  If no self-loops and no parallel edges are found, the graph is simple.
     *
     * What does it return?
     *  A boolean:
     *    - true:  The graph is simple (no self-loops, no parallel edges).
     *    - false: The graph is not simple (has self-loops or parallel edges).
     *
     * Discrete Math Definition:
     *  - A simple graph has no self-loops and no parallel edges.
     *  - A multigraph allows self-loops or parallel edges (or both).
     */
    function detectGraphSimplicity(nodesOrGraph, edges, graphType) {
        let nodes, actualEdges, actualType;

        if (nodesOrGraph && !Array.isArray(nodesOrGraph) && typeof nodesOrGraph === 'object') {
            nodes = nodesOrGraph.nodes;
            actualEdges = nodesOrGraph.edges;
            actualType = nodesOrGraph.type;
        } else {
            nodes = nodesOrGraph;
            actualEdges = edges;
            actualType = graphType;
        }

        // --- BASIC VALIDATION ---
        if (!Array.isArray(nodes) || !Array.isArray(actualEdges)) {
            return false;
        }

        // --- EDGE MEMORY ---
        // Stores each edge already seen, so duplicates can be detected.
        const seenEdges = new Set();

        // --- SCAN EVERY EDGE ---
        for (const edge of actualEdges) {

            const from = String(edge.from);
            const to = String(edge.to);

            // --- CHECK 1: SELF-LOOPS ---
            // Example A -> A
            if (from === to) { return false; }

            let edgeKey;

            // --- DIRECTED GRAPH ---
            if (actualType === 'directed') {

                // In directed graphs, direction matters.
                // A->B and B->A are different edges.
                edgeKey = `${from}->${to}`;

            }

            // --- UNDIRECTED GRAPH ---
            else if (actualType === 'undirected') {

                // In undirected graphs, direction does not matter.
                // A-B and B-A must generate the same key.
                edgeKey =
                    from < to
                        ? `${from}-${to}`
                        : `${to}-${from}`;
            }

            // --- INVALID GRAPH TYPE ---
            else {
                return false;
            }

            // --- CHECK 2: PARALLEL EDGES ---
            // If the same connection already exists,
            // the graph is not simple.
            if (seenEdges.has(edgeKey)) {
                return false;
            }

            // Store this edge for future comparisons.
            seenEdges.add(edgeKey);
        }

        // If no invalid structures were found,
        // the graph is simple.
        return true;

    }    // ===== 3. COMPLETE GRAPH DETECTION =====

    /**
     * Function: detectGraphCompleteness
     * What does it receive?:
     *  - nodes (array): List of node objects in the graph.
     *  - edges (array): List of edge objects in the graph.
     *  - graphType (string): Either 'directed' or 'undirected'.
     *
     * What does it do?:
     *  Determines if a graph is COMPLETE or NOT COMPLETE following strict rules:
     *
     *  STEP 1 — BASIC VALIDATION:
     *    - If 0 or 1 nodes: return "Complete graph" (trivially complete).
     *
     *  STEP 2 — REJECT INVALID STRUCTURES:
     *    - If self-loops or parallel edges exist: return "Not complete graph"
     *    - A complete graph must be simple (no self-loops, no parallel edges).
     *
     *  STEP 3 — UNDIRECTED GRAPHS:
     *    - A-B and B-A represent the SAME edge.
     *    - Expected edge count: n*(n-1)/2
     *    - Every pair of distinct nodes must be connected exactly once.
     *
     *  STEP 4 — DIRECTED GRAPHS:
     *    - A->B and B->A are DIFFERENT edges.
     *    - Expected edge count: n*(n-1)
     *    - For every pair of distinct nodes, both A->B and B->A must exist.
     *
     * What does it return?:
     *  A string: "Complete graph" or "Not complete graph".
     *
     * Discrete Math Definition:
     *  - A complete graph (Kn) is a simple graph where every pair of distinct
     *    vertices is connected by exactly one edge.
     */
    function detectGraphCompleteness(nodes, edges, graphType) {

        const n = nodes.length;

        // --- STEP 1: TRIVIAL CASES ---
        // A graph with 0 or 1 node is trivially complete.
        if (n <= 1) {
            return true;
        }

        // --- STEP 3: COLLECT NODE IDS ---
        // We store all valid node IDs in a Set for fast lookup.
        const nodeIds = new Set();
        for (const node of nodes) {
            nodeIds.add(String(node.id));
        }

        // --- STEP 4: SCAN EDGES AND CHECK BASIC VALIDITY ---
        // We use a Set to detect duplicate edges.
        const seenEdges = new Set();

        for (const edge of edges) {
            const from = String(edge.from);
            const to = String(edge.to);

            // An edge must connect existing nodes only.
            if (!nodeIds.has(from) || !nodeIds.has(to)) {
                return false;
            }

            // A complete graph cannot contain self-loops.
            if (from === to) { return false; }

            // Build a normalized edge key.
            let edgeKey;

            if (graphType === 'directed') {
                // In directed graphs, direction matters.
                // A->B and B->A are different edges.
                edgeKey = `${from}->${to}`;
            } else {
                // In undirected graphs, direction does not matter.
                // A-B and B-A must generate the same key.
                if (from < to) {// Note: javascript can detect the minor and major string per alphabetic. XD, crazy
                    edgeKey = `${from}-${to}`;
                } else {
                    edgeKey = `${to}-${from}`;
                }
            }

            // Duplicate edge = parallel edge = not complete.
            if (seenEdges.has(edgeKey)) {
                return false;
            }

            seenEdges.add(edgeKey);
        }

        // --- STEP 5: VERIFY ALL REQUIRED CONNECTIONS ---
        // Count-based checks are not enough.
        // We must confirm that every required pair actually exists.

        const ids = [...nodeIds];

        if (graphType === 'directed') {
            // Every ordered pair of distinct nodes must exist.
            for (const from of ids) {
                for (const to of ids) {
                    if (from === to) {
                        continue;
                    }

                    const requiredKey = `${from}->${to}`;

                    if (!seenEdges.has(requiredKey)) {
                        return false;
                    }
                }
            }
        } else {
            // Every unordered pair of distinct nodes must exist.
            for (let i = 0; i < ids.length; i++) {
                for (let j = i + 1; j < ids.length; j++) {
                    const a = ids[i];
                    const b = ids[j];

                    const requiredKey = a < b ? `${a}-${b}` : `${b}-${a}`;

                    if (!seenEdges.has(requiredKey)) {
                        return false;
                    }
                }
            }
        }

        // If every required connection exists, the graph is complete.
        return 'Complete graph';
    }

    // ===== 3.1 HELPER FUNCTIONS FOR CYCLE DETECTION AND CONNECTIVITY =====

    /**
     * Function: hasDirectedCycle
     * What does it receive?:
     *  - nodes (array): List of node objects.
     *  - edges (array): List of edge objects.
     * What does it do?:
     *  Detects if there is a directed cycle in the graph using DFS and a recursion stack.
     * What does it return?:
     *  A boolean (true if a cycle is found, false otherwise).
     */
    function hasDirectedCycle(nodes, edges) { //Note: this is for directed graphs
        const adj = {};
        for (const node of nodes) { //Note: ID of nodes
            adj[node.id] = [];
        }
        for (const edge of edges) { //Note: ID of edges
            const from = String(edge.from);
            const to = String(edge.to);
            if (adj[from] && adj[to]) {
                adj[from].push(to);
            }
        }

        const visited = new Set();
        const recStack = new Set();

        function dfs(nodeId) { //Note: validation of cycle
            visited.add(nodeId);
            recStack.add(nodeId);

            const neighbors = adj[nodeId] || [];
            for (const neighbor of neighbors) {
                if (recStack.has(neighbor)) {
                    return true;
                }
                if (!visited.has(neighbor)) {
                    if (dfs(neighbor)) {
                        return true;
                    }
                }
            }

            recStack.delete(nodeId);
            return false;
        }

        for (const node of nodes) {
            const nodeId = String(node.id);
            if (!visited.has(nodeId)) {
                if (dfs(nodeId)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Function: hasUndirectedCycle
     * What does it receive?:
     *  - nodes (array): List of node objects.
     *  - edges (array): List of edge objects.
     *  - graphType (string): Graph type ('directed' or 'undirected').
     * What does it do?:
     *  Detects if there is an undirected cycle in the graph.
     *  It treats all edges as undirected. If the graph is not simple (has self-loops or parallel edges),
     *  it automatically has an undirected cycle. Otherwise, it uses DFS to detect cycles of length >= 3.
     * What does it return?:
     *  A boolean (true if a cycle is found, false otherwise).
     */
    function hasUndirectedCycle(nodes, edges, graphType) { //Note: dect de cycle
        // If the graph is not simple, it contains cycles (either self-loops or parallel edges).
        if (!detectGraphSimplicity(nodes, edges, graphType)) {
            return true;
        }

        const adj = {};
        for (const node of nodes) {
            adj[node.id] = [];
        }
        for (const edge of edges) {
            const from = String(edge.from);
            const to = String(edge.to);
            if (adj[from] && adj[to]) {
                if (!adj[from].includes(to)) adj[from].push(to);
                if (!adj[to].includes(from)) adj[to].push(from);
            }
        }

        const visited = new Set();

        // Standard DFS for cycle detection in undirected graph
        function dfs(nodeId, parentId) {//Note: for all graph, detect one cycle
            visited.add(nodeId);

            const neighbors = adj[nodeId] || [];
            for (const neighbor of neighbors) {
                if (neighbor === parentId) {
                    continue;
                }
                if (visited.has(neighbor)) {
                    return true;
                }
                if (dfs(neighbor, nodeId)) {
                    return true;
                }
            }
            return false;
        }

        for (const node of nodes) { //Note: onte to one node, detect the cycle
            const nodeId = String(node.id);
            if (!visited.has(nodeId)) {
                if (dfs(nodeId, null)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Function: isConnected
     * What does it receive?:
     *  - nodes (array): List of node objects.
     *  - edges (array): List of edge objects.
     * What does it do?:
     *  Checks if the graph is connected, treating all edges as undirected.
     * What does it return?:
     *  A boolean (true if connected, false otherwise).
     */
    function isConnected(nodes, edges) { //Note: detect connections
        if (nodes.length <= 1) {
            return true; //Note: exeption case
        }

        const adj = {};
        for (const node of nodes) {
            adj[node.id] = [];
        }
        for (const edge of edges) {
            const from = String(edge.from);
            const to = String(edge.to);
            if (adj[from] && adj[to]) {
                adj[from].push(to);
                adj[to].push(from);
            }
        }

        const visited = new Set();
        const startNode = String(nodes[0].id);

        function dfs(nodeId) {
            visited.add(nodeId);
            const neighbors = adj[nodeId] || [];
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    dfs(neighbor);
                }
            }
        }

        dfs(startNode);

        return visited.size === nodes.length;
    }

    // ===== 3.2 MAIN CLASSIFICATION FUNCTIONS =====

    /**
     * Function: detectDAG
     * What does it receive?:
     *  - nodes (array): List of node objects.
     *  - edges (array): List of edge objects.
     *  - graphType (string): Either 'directed' or 'undirected'.
     * What does it do?:
     *  Determines if the graph is a Directed Acyclic Graph (DAG).
     *  To be a DAG, the graph must be directed and have no directed cycles.
     * What does it return?:
     *  A boolean (true if it is a DAG, false otherwise).
     */
    function detectDAG(nodes, edges) { //Note: inverted of cycle XD
        return !hasDirectedCycle(nodes, edges);
    }

    /**
     * Function: detectTree
     * What does it receive?:
     *  - nodes (array): List of node objects.
     *  - edges (array): List of edge objects.
     *  - graphType (string): Either 'directed' or 'undirected'.
     * What does it do?:
     *  Determines if the graph is a Tree.
     *  To be a tree, a graph must be simple (no loops or parallel edges),
     *  connected (treating all edges as undirected), acyclic (no undirected cycles),
     *  and contain at least one node.
     * What does it return?:
     *  A boolean (true if it is a tree, false otherwise).
     */
    function detectTree(nodes, edges, graphType) { //Note: conditions of is tree or not xd
        if (nodes.length === 0) {
            return false;
        }
        // A tree must be simple (no self-loops or parallel edges)
        if (!detectGraphSimplicity(nodes, edges, graphType)) {
            return false;
        }
        // A tree must be connected
        if (!isConnected(nodes, edges)) {
            return false;
        }
        // A tree must be acyclic (no undirected cycles)
        return !hasUndirectedCycle(nodes, edges, graphType);
    }

    /**
     * Function: detectForest
     * What does it receive?:
     *  - nodes (array): List of node objects.
     *  - edges (array): List of edge objects.
     *  - graphType (string): Either 'directed' or 'undirected'.
     * What does it do?:
     *  Determines if the graph is a Forest.
     *  To be a forest, a graph must be simple (no loops or parallel edges)
     *  and acyclic (no undirected cycles).
     * What does it return?:
     *  A boolean (true if it is a forest, false otherwise).
     */
    function detectForest(nodes, edges, graphType) { //Note: same of tree but whit a one less condition
        // A forest must be simple (no self-loops or parallel edges)
        if (!detectGraphSimplicity(nodes, edges, graphType)) {
            return false;
        }
        // A forest must be acyclic (no undirected cycles)
        return !hasUndirectedCycle(nodes, edges, graphType);
    }

    // ===== 3.3 CHROMATIC NUMBER =====

    /**
     * Function: calculateChromaticColoring
     * What does it receive?:
     *  - nodes (array): List of node objects in the graph.
     *  - edges (array): List of edge objects in the graph.
     * What does it do?:
     *  Calculates the exact chromatic number using the DSATUR strategy with
     *  backtracking and pruning. Edge direction, weights, and duplicate edges do
     *  not affect vertex coloring, so every connection is treated as one
     *  undirected adjacency.
     * What does it return?: An object with:
     *  - number: Minimum amount of colors required, 0 for an empty graph, or null
     *    when a self-loop makes proper coloring impossible.
     *  - coloring: Object that maps each node ID to its zero-based color index.
     */
    function calculateChromaticColoring(nodes, edges) {
        if (!Array.isArray(nodes) || !Array.isArray(edges)) {
            return { number: null, coloring: {} };
        }

        // Use string IDs consistently, as the other graph algorithms do.
        const nodeIds = [...new Set(nodes.map(node => String(node.id)))];
        if (nodeIds.length === 0) {
            return { number: 0, coloring: {} };
        }

        // A Set for every vertex removes parallel and reciprocal duplicate edges.
        const adjacency = new Map(nodeIds.map(id => [id, new Set()]));

        for (const edge of edges) {
            const from = String(edge.from);
            const to = String(edge.to);

            // Ignore connections whose endpoints do not belong to the graph.
            if (!adjacency.has(from) || !adjacency.has(to)) {
                continue;
            }

            if (from === to) {
                return { number: null, coloring: {} };
            }

            // Direction and weight do not affect the conventional chromatic number.
            adjacency.get(from).add(to);
            adjacency.get(to).add(from);
        }

        /** Selects the uncolored vertex with highest saturation, breaking ties by degree. */
        function selectVertex(colors) {
            let selected = null;
            let highestSaturation = -1;
            let highestDegree = -1;

            for (const id of nodeIds) {
                if (colors.has(id)) continue;

                const neighborColors = new Set();
                for (const neighbor of adjacency.get(id)) {
                    if (colors.has(neighbor)) {
                        neighborColors.add(colors.get(neighbor));
                    }
                }

                const saturation = neighborColors.size;
                const degree = adjacency.get(id).size;
                if (saturation > highestSaturation ||
                    (saturation === highestSaturation && degree > highestDegree)) {
                    selected = id;
                    highestSaturation = saturation;
                    highestDegree = degree;
                }
            }

            return selected;
        }

        // First obtain a valid DSATUR greedy coloring to use as an upper bound.
        const greedyColors = new Map();
        let greedyColorCount = 0;

        while (greedyColors.size < nodeIds.length) {
            const vertex = selectVertex(greedyColors);
            const forbiddenColors = new Set();

            for (const neighbor of adjacency.get(vertex)) {
                if (greedyColors.has(neighbor)) {
                    forbiddenColors.add(greedyColors.get(neighbor));
                }
            }

            let color = 0;
            while (forbiddenColors.has(color)) color++;
            greedyColors.set(vertex, color);
            greedyColorCount = Math.max(greedyColorCount, color + 1);
        }

        let bestColorCount = greedyColorCount;
        let bestColoring = new Map(greedyColors);
        const colors = new Map();

        /** Explores only colorings that can improve the current valid upper bound. */
        function backtrack(usedColorCount) {
            if (usedColorCount >= bestColorCount) return;

            if (colors.size === nodeIds.length) {
                bestColorCount = usedColorCount;
                bestColoring = new Map(colors);
                return;
            }

            const vertex = selectVertex(colors);
            const forbiddenColors = new Set();
            for (const neighbor of adjacency.get(vertex)) {
                if (colors.has(neighbor)) {
                    forbiddenColors.add(colors.get(neighbor));
                }
            }

            // Try existing colors first to favor solutions with fewer colors.
            for (let color = 0; color < usedColorCount; color++) {
                if (forbiddenColors.has(color)) continue;

                colors.set(vertex, color);
                backtrack(usedColorCount);
                colors.delete(vertex);
            }

            // All unused colors are symmetric, so only the next new color is needed.
            if (usedColorCount + 1 < bestColorCount) {
                colors.set(vertex, usedColorCount);
                backtrack(usedColorCount + 1);
                colors.delete(vertex);
            }
        }

        // A one-color upper bound is already optimal for every non-empty graph.
        if (bestColorCount > 1) {
            backtrack(0);
        }

        return {
            number: bestColorCount,
            coloring: Object.fromEntries(bestColoring)
        };
    }

    /**
     * Function: calculateChromaticNumber
     * What does it receive?: The graph nodes and edges.
     * What does it do?: Preserves the original public API by reusing the complete
     * chromatic solution and returning only its numeric result.
     * What does it return?: The exact chromatic number, or null for a self-loop.
     */
    function calculateChromaticNumber(nodes, edges) {
        return calculateChromaticColoring(nodes, edges).number;
    }

    // ===== 4. TXT IMPORT / EXPORT =====

    /**
     * Function: initTxtEvents
     * What does it do?: Connects the import and export buttons to their corresponding logic.
     * What does it return?: Nothing.
     */

    /**
     * IMPORTANTE → Si eres el que esta revisando el codigo, no leas esta funcion "initTxtEvents"
     * Esta funcion solo es para hacer visible lo que revisate antes, por lo que, a menos que
     * desees saber como funciona algo visual sobre JS y html juntos, no hace falte que lo leas.
     */
    function initTxtEvents() {
        const importBtn = document.getElementById('btn-import-txt');
        const exportBtn = document.getElementById('btn-export-txt');
        const fileInput = document.getElementById('import-txt-input');

        if (importBtn && fileInput) {
            importBtn.addEventListener('click', () => {
                fileInput.value = ''; // Reset file input so selecting the same file fires change event
                fileInput.click();
            });

            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                // Validate that the file is a .txt
                if (!file.name.endsWith('.txt')) {
                    showToast('El archivo seleccionado debe ser un archivo de texto (.txt)', 'error');
                    return;
                }

                importGraphFromTxt(file);
            });
        }

        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                exportGraphToTxt();
            });
        }
    }

    /**
     * Function: importGraphFromTxt
     * What does it receive?: A file object.
     * What does it do?: Reads the file, parses it using TxtTranslator, and loads it into the Editor.
     */
    function importGraphFromTxt(file) {
        const reader = new FileReader();

        reader.onload = (e) => {
            const textContent = e.target.result;
            try {
                // Get the current configuration from the editor form to decide type/weighted.
                const currentType = document.getElementById('graph-type').value || 'undirected';
                const currentWeighted = document.getElementById('graph-weighted').value === 'yes';

                // Get graph name from file name (without extension)
                const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || 'Grafo Importado';

                // Call TxtTranslator to parse the TXT content
                const parsedGraph = TxtTranslator.parseTxtToGraph(textContent, currentType, currentWeighted, baseName);

                // Load the parsed graph object into the Editor
                Editor.loadGraphObject(parsedGraph);

                showToast(`Grafo "${parsedGraph.name}" importado exitosamente`, 'success');
            } catch (err) {
                // Show a clear validation error to the user
                showToast(err.message, 'error');
            }
        };

        reader.onerror = () => {
            showToast('Error al leer el archivo seleccionado.', 'error');
        };

        reader.readAsText(file);
    }

    /**
     * Function: exportGraphToTxt
     * What does it do?: Retrieves the current graph being edited from Editor, converts it to TXT format,
     * and downloads it to the user's computer.
     */
    function exportGraphToTxt() {
        // Retrieve current graph from Editor
        const currentGraph = Editor.getCurrentGraph();
        if (!currentGraph || currentGraph.nodes.length === 0) {
            showToast('No hay nodos en el grafo actual para exportar.', 'error');
            return;
        }

        try {
            // Call TxtTranslator to convert graph to TXT format
            const txtContent = TxtTranslator.exportGraphToTxt(currentGraph);

            // Trigger file download
            const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            // Clean up the name or use default
            const fileName = (currentGraph.name.trim() || 'grafo').replace(/[^a-z0-9_-]/gi, '_') + '.txt';
            link.download = fileName;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            URL.revokeObjectURL(url);
            showToast('Grafo exportado exitosamente.', 'success');
        } catch (err) {
            showToast('Error al exportar el grafo.', 'error');
        }
    }

    // Expose public functions for other modules to use.
    return {
        searchAndFocusNode,
        initSearchEvents,
        detectGraphSimplicity,
        detectGraphCompleteness,
        detectDAG,
        detectTree,
        detectForest,
        calculateChromaticColoring,
        calculateChromaticNumber,
        initTxtEvents,
        importGraphFromTxt,
        exportGraphToTxt
    };
})();

// Make the module available globally for browser scripts.
window.Requerimientos = Requerimientos;
