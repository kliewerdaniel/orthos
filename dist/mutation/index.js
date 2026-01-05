import { ReorganizationRisk } from '../types/index.js';
/**
 * Graph mutation utilities for applying structural changes
 * Handles the safe modification of cognitive graphs during reorganization
 */
export class GraphMutationEngine {
    /**
     * Apply a mutation operation to a graph
     */
    static applyMutation(graph, operation) {
        const new_graph = {
            nodes: new Map(graph.nodes),
            edges: [...graph.edges],
            entry_points: [...graph.entry_points],
            exit_points: [...graph.exit_points]
        };
        switch (operation.operation) {
            case 'add_node':
                this.addNode(new_graph, operation.target, operation.details);
                break;
            case 'remove_node':
                this.removeNode(new_graph, operation.target);
                break;
            case 'add_edge':
                this.addEdge(new_graph, operation.target, operation.details);
                break;
            case 'remove_edge':
                this.removeEdge(new_graph, operation.target);
                break;
            case 'modify_node':
                this.modifyNode(new_graph, operation.target, operation.details);
                break;
            default:
                throw new Error(`Unknown mutation operation: ${operation.operation}`);
        }
        return new_graph;
    }
    /**
     * Apply multiple mutations to a graph
     */
    static applyMutations(graph, mutations) {
        let current_graph = graph;
        for (const mutation of mutations) {
            current_graph = this.applyMutation(current_graph, mutation);
        }
        return current_graph;
    }
    /**
     * Create a mutation from a graph comparison
     */
    static createMutation(original, modified) {
        const mutations = [];
        // Find added nodes
        for (const [node_id, node] of modified.nodes) {
            if (!original.nodes.has(node_id)) {
                mutations.push({
                    operation: 'add_node',
                    target: node_id,
                    details: { node },
                    reversible: true
                });
            }
        }
        // Find removed nodes
        for (const node_id of original.nodes.keys()) {
            if (!modified.nodes.has(node_id)) {
                mutations.push({
                    operation: 'remove_node',
                    target: node_id,
                    details: {},
                    reversible: true
                });
            }
        }
        // Find added edges
        for (const edge of modified.edges) {
            const exists_in_original = original.edges.some(orig_edge => orig_edge.from === edge.from && orig_edge.to === edge.to);
            if (!exists_in_original) {
                mutations.push({
                    operation: 'add_edge',
                    target: `${edge.from}->${edge.to}`,
                    details: { edge },
                    reversible: true
                });
            }
        }
        // Find removed edges
        for (const edge of original.edges) {
            const exists_in_modified = modified.edges.some(mod_edge => mod_edge.from === edge.from && mod_edge.to === edge.to);
            if (!exists_in_modified) {
                mutations.push({
                    operation: 'remove_edge',
                    target: `${edge.from}->${edge.to}`,
                    details: {},
                    reversible: true
                });
            }
        }
        // Find modified nodes (simplified - just check if node exists in both)
        for (const [node_id, original_node] of original.nodes) {
            const modified_node = modified.nodes.get(node_id);
            if (modified_node && original_node !== modified_node) {
                mutations.push({
                    operation: 'modify_node',
                    target: node_id,
                    details: { original_node, modified_node },
                    reversible: true
                });
            }
        }
        return {
            original_graph: original,
            mutated_graph: modified,
            mutations,
            reasoning: 'Generated from graph comparison',
            risk_assessment: this.assessMutationRisk(mutations)
        };
    }
    /**
     * Validate that a mutation can be safely applied
     */
    static validateMutation(graph, operation) {
        const errors = [];
        switch (operation.operation) {
            case 'add_node':
                if (graph.nodes.has(operation.target)) {
                    errors.push(`Node ${operation.target} already exists`);
                }
                break;
            case 'remove_node':
                if (!graph.nodes.has(operation.target)) {
                    errors.push(`Node ${operation.target} does not exist`);
                }
                else {
                    // Check if removing this node would disconnect the graph
                    const connected_nodes = new Set();
                    this.traverseGraph(graph, connected_nodes, graph.entry_points[0]);
                    if (!connected_nodes.has(operation.target)) {
                        // Node is not in main connected component anyway
                    }
                    else if (connected_nodes.size <= 2) {
                        errors.push(`Removing ${operation.target} would leave insufficient nodes`);
                    }
                }
                break;
            case 'add_edge':
                if (!operation.details?.edge) {
                    errors.push('Edge details missing for add_edge operation');
                }
                else {
                    const edge = operation.details.edge;
                    if (!graph.nodes.has(edge.from) || !graph.nodes.has(edge.to)) {
                        errors.push(`Edge connects non-existent nodes: ${edge.from} -> ${edge.to}`);
                    }
                    // Check for cycles (simplified)
                    if (this.wouldCreateCycle(graph, edge)) {
                        errors.push(`Adding edge ${edge.from} -> ${edge.to} would create a cycle`);
                    }
                }
                break;
            case 'remove_edge':
                const edge_parts = operation.target.split('->');
                if (edge_parts.length !== 2) {
                    errors.push(`Invalid edge target format: ${operation.target}`);
                }
                else {
                    const [from, to] = edge_parts;
                    const edge_exists = graph.edges.some(e => e.from === from && e.to === to);
                    if (!edge_exists) {
                        errors.push(`Edge ${from} -> ${to} does not exist`);
                    }
                }
                break;
            case 'modify_node':
                if (!graph.nodes.has(operation.target)) {
                    errors.push(`Node ${operation.target} does not exist for modification`);
                }
                break;
        }
        return {
            valid: errors.length === 0,
            errors
        };
    }
    /**
     * Assess the risk level of a set of mutations
     */
    static assessMutationRisk(mutations) {
        let risk_score = 0;
        for (const mutation of mutations) {
            switch (mutation.operation) {
                case 'remove_node':
                    risk_score += 3; // High risk
                    break;
                case 'add_node':
                    risk_score += 1; // Low risk
                    break;
                case 'remove_edge':
                    risk_score += 2; // Medium risk
                    break;
                case 'add_edge':
                    risk_score += 1; // Low risk
                    break;
                case 'modify_node':
                    risk_score += 2; // Medium risk
                    break;
            }
        }
        if (risk_score >= 8)
            return ReorganizationRisk.CRITICAL;
        if (risk_score >= 5)
            return ReorganizationRisk.HIGH;
        if (risk_score >= 3)
            return ReorganizationRisk.MEDIUM;
        return ReorganizationRisk.LOW;
    }
    /**
     * Generate a human-readable description of mutations
     */
    static describeMutations(mutations) {
        const descriptions = [];
        for (const mutation of mutations) {
            switch (mutation.operation) {
                case 'add_node':
                    descriptions.push(`Add node: ${mutation.target}`);
                    break;
                case 'remove_node':
                    descriptions.push(`Remove node: ${mutation.target}`);
                    break;
                case 'add_edge':
                    const edge = mutation.details?.edge;
                    descriptions.push(`Add edge: ${edge?.from} -> ${edge?.to}`);
                    break;
                case 'remove_edge':
                    descriptions.push(`Remove edge: ${mutation.target}`);
                    break;
                case 'modify_node':
                    descriptions.push(`Modify node: ${mutation.target}`);
                    break;
            }
        }
        return descriptions.join(', ');
    }
    // Private helper methods
    static addNode(graph, node_id, details) {
        if (details?.node) {
            graph.nodes.set(node_id, details.node);
        }
    }
    static removeNode(graph, node_id) {
        graph.nodes.delete(node_id);
        // Remove all edges involving this node
        graph.edges = graph.edges.filter(edge => edge.from !== node_id && edge.to !== node_id);
        // Remove from entry/exit points
        graph.entry_points = graph.entry_points.filter(id => id !== node_id);
        graph.exit_points = graph.exit_points.filter(id => id !== node_id);
    }
    static addEdge(graph, _edge_id, details) {
        if (details?.edge) {
            graph.edges.push(details.edge);
        }
    }
    static removeEdge(graph, edge_target) {
        const [from, to] = edge_target.split('->');
        graph.edges = graph.edges.filter(edge => !(edge.from === from && edge.to === to));
    }
    static modifyNode(graph, node_id, details) {
        if (details?.modified_node) {
            graph.nodes.set(node_id, details.modified_node);
        }
    }
    static traverseGraph(graph, visited, start_node) {
        if (visited.has(start_node) || !graph.nodes.has(start_node)) {
            return;
        }
        visited.add(start_node);
        // Find all nodes reachable from this node
        const reachable = graph.edges
            .filter(edge => edge.from === start_node)
            .map(edge => edge.to);
        for (const node of reachable) {
            this.traverseGraph(graph, visited, node);
        }
    }
    static wouldCreateCycle(graph, new_edge) {
        // Simple cycle detection using DFS
        const visited = new Set();
        const recursion_stack = new Set();
        const hasCycleFrom = (node) => {
            visited.add(node);
            recursion_stack.add(node);
            // Check all neighbors including the potential new edge
            const neighbors = graph.edges
                .filter(edge => edge.from === node)
                .map(edge => edge.to);
            if (new_edge.from === node) {
                neighbors.push(new_edge.to);
            }
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor) && hasCycleFrom(neighbor)) {
                    return true;
                }
                else if (recursion_stack.has(neighbor)) {
                    return true;
                }
            }
            recursion_stack.delete(node);
            return false;
        };
        // Check for cycles starting from new_edge.to
        return hasCycleFrom(new_edge.to);
    }
}
/**
 * Utilities for graph analysis and optimization
 */
export class GraphAnalysisUtils {
    /**
     * Calculate graph complexity metrics
     */
    static calculateComplexityMetrics(graph) {
        const node_count = graph.nodes.size;
        const edge_count = graph.edges.length;
        // Calculate degrees
        const degrees = new Map();
        graph.edges.forEach(edge => {
            degrees.set(edge.from, (degrees.get(edge.from) || 0) + 1);
            degrees.set(edge.to, (degrees.get(edge.to) || 0) + 1);
        });
        const total_degree = Array.from(degrees.values()).reduce((sum, deg) => sum + deg, 0);
        const average_degree = node_count > 0 ? total_degree / node_count : 0;
        // Calculate density (undirected graph)
        const max_edges = node_count * (node_count - 1) / 2;
        const density = max_edges > 0 ? edge_count / max_edges : 0;
        // Count connected components (simplified - just check reachability from entry points)
        const visited = new Set();
        let connected_components = 0;
        for (const entry_point of graph.entry_points) {
            if (!visited.has(entry_point)) {
                GraphMutationEngine['traverseGraph'](graph, visited, entry_point);
                connected_components++;
            }
        }
        // Add isolated nodes as separate components
        for (const node_id of graph.nodes.keys()) {
            if (!visited.has(node_id)) {
                connected_components++;
            }
        }
        return {
            node_count,
            edge_count,
            average_degree,
            density,
            connected_components
        };
    }
    /**
     * Find critical paths in the graph
     */
    static findCriticalPaths(graph) {
        const paths = [];
        // For each entry point, find paths to exit points
        for (const entry of graph.entry_points) {
            for (const exit of graph.exit_points) {
                const found_paths = this.findPaths(graph, entry, exit, new Set());
                paths.push(...found_paths.map(path => ({
                    path,
                    length: path.length,
                    complexity: this.calculatePathComplexity(graph, path)
                })));
            }
        }
        return paths.sort((a, b) => b.complexity - a.complexity); // Most complex first
    }
    /**
     * Identify redundant nodes (nodes that don't contribute to output)
     */
    static findRedundantNodes(graph) {
        const reachable_from_entry = new Set();
        const can_reach_exit = new Set();
        // Find nodes reachable from entry points
        for (const entry of graph.entry_points) {
            GraphMutationEngine['traverseGraph'](graph, reachable_from_entry, entry);
        }
        // Find nodes that can reach exit points (reverse traversal)
        const reverse_graph = this.buildReverseGraph(graph);
        for (const exit of graph.exit_points) {
            GraphMutationEngine['traverseGraph'](reverse_graph, can_reach_exit, exit);
        }
        // Nodes that are in both sets are on valid paths
        const critical_nodes = new Set([...reachable_from_entry].filter(node => can_reach_exit.has(node)));
        // Redundant nodes are those reachable from entry but not on any critical path
        return Array.from(reachable_from_entry).filter(node => !critical_nodes.has(node));
    }
    // Private helper methods
    static findPaths(graph, current, target, visited, path = []) {
        const current_path = [...path, current];
        visited.add(current);
        if (current === target) {
            visited.delete(current); // Backtrack
            return [current_path];
        }
        const paths = [];
        const neighbors = graph.edges
            .filter(edge => edge.from === current)
            .map(edge => edge.to);
        for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                paths.push(...this.findPaths(graph, neighbor, target, visited, current_path));
            }
        }
        visited.delete(current); // Backtrack
        return paths;
    }
    static calculatePathComplexity(graph, path) {
        let complexity = 0;
        for (let i = 0; i < path.length - 1; i++) {
            const from = path[i];
            const to = path[i + 1];
            // Find the edge
            const edge = graph.edges.find(e => e.from === from && e.to === to);
            if (edge) {
                // Add complexity based on conditions, etc.
                complexity += edge.condition ? 2 : 1;
            }
        }
        return complexity;
    }
    static buildReverseGraph(graph) {
        return {
            nodes: graph.nodes,
            edges: graph.edges.map(edge => ({ from: edge.to, to: edge.from, condition: edge.condition })),
            entry_points: graph.exit_points,
            exit_points: graph.entry_points
        };
    }
}
//# sourceMappingURL=index.js.map