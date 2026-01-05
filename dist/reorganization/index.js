import { ReorganizationType, ReorganizationRisk } from '../types/index.js';
import { StressMetricsAnalyzer, MetricsUtils } from '../metrics/index.js';
/**
 * Cognitive Reorganization Engine (CRE)
 * Monitors system stress and triggers structural adaptations
 */
export class CognitiveReorganizationEngine {
    analyzer;
    thresholds;
    reorganization_history;
    constructor(thresholds) {
        this.analyzer = new StressMetricsAnalyzer(thresholds);
        this.thresholds = thresholds;
        this.reorganization_history = [];
    }
    /**
     * Analyze trace and determine if reorganization is needed
     */
    analyzeTrace(trace) {
        const stress_metrics = this.analyzer.analyzeStress(trace);
        const should_reorganize = this.analyzer.shouldReorganize(stress_metrics);
        if (!should_reorganize) {
            return {
                should_reorganize: false,
                stress_metrics
            };
        }
        const reorganization_plan = this.createReorganizationPlan(stress_metrics, trace);
        return {
            should_reorganize: true,
            stress_metrics,
            reorganization_plan
        };
    }
    /**
     * Execute a reorganization plan on a cognitive graph
     */
    reorganize(graph, plan) {
        console.log('🔄 Executing reorganization plan...');
        console.log(`Risk Level: ${plan.risk_level}`);
        console.log(`Expected Stress Reduction: ${(plan.expected_stress_reduction * 100).toFixed(1)}%`);
        console.log('Actions:');
        plan.actions.forEach((action, index) => {
            console.log(`  ${index + 1}. ${action.type}: ${action.target} - ${action.reason}`);
        });
        let modified_graph = graph;
        // Execute each action
        for (const action of plan.actions) {
            modified_graph = this.executeAction(modified_graph, action);
            this.reorganization_history.push(action);
        }
        console.log('✅ Reorganization completed');
        return modified_graph;
    }
    /**
     * Create a reorganization plan based on stress analysis
     */
    createReorganizationPlan(metrics, trace) {
        const actions = [];
        const reasoning = [];
        let expected_stress_reduction = 0.0;
        // Identify primary stress sources
        const primary_stress = MetricsUtils.identifyPrimaryStressSource(metrics, this.thresholds);
        reasoning.push(`Primary stress source identified: ${primary_stress}`);
        // Create actions based on stress sources
        switch (primary_stress) {
            case 'contradiction':
                actions.push(...this.createContradictionActions(metrics, trace));
                expected_stress_reduction += 0.4;
                reasoning.push('High contradiction density detected - implementing contradiction resolution strategies');
                break;
            case 'validation':
                actions.push(...this.createValidationActions(metrics, trace));
                expected_stress_reduction += 0.3;
                reasoning.push('High validation failure rate - strengthening validation mechanisms');
                break;
            case 'entropy':
                actions.push(...this.createEntropyActions(metrics, trace));
                expected_stress_reduction += 0.3;
                reasoning.push('High trace entropy - implementing complexity reduction measures');
                break;
            case 'loops':
                actions.push(...this.createLoopActions(metrics, trace));
                expected_stress_reduction += 0.5;
                reasoning.push('Correction loops detected - breaking cyclic patterns');
                break;
            case 'length':
                actions.push(...this.createLengthActions(metrics, trace));
                expected_stress_reduction += 0.2;
                reasoning.push('Excessive trace length - implementing pruning strategies');
                break;
            case 'confidence':
                actions.push(...this.createConfidenceActions(metrics, trace));
                expected_stress_reduction += 0.3;
                reasoning.push('Low confidence levels - adjusting confidence thresholds');
                break;
            default:
                // Fallback: general stress reduction
                actions.push(this.createResetAction('General stress reduction - trace reset'));
                expected_stress_reduction += 0.1;
                reasoning.push('Multiple stress sources detected - applying general stress reduction');
        }
        // Determine risk level based on actions
        const risk_level = this.assessRiskLevel(actions);
        return {
            actions,
            expected_stress_reduction: Math.min(expected_stress_reduction, 1.0),
            risk_level,
            reasoning
        };
    }
    /**
     * Create actions to address contradiction stress
     */
    createContradictionActions(metrics, trace) {
        const actions = [];
        // Find nodes with high contradiction involvement
        const node_contradiction_counts = this.countNodeContradictions(trace);
        // Disable the most problematic node
        const worst_node = Object.entries(node_contradiction_counts)
            .sort(([, a], [, b]) => b - a)[0];
        if (worst_node && worst_node[1] > 2) {
            actions.push({
                type: ReorganizationType.DISABLE_NODE,
                target: worst_node[0],
                reason: `Node involved in ${worst_node[1]} contradictions - temporarily disabling`,
                expected_impact: 0.4,
                timestamp: new Date().toISOString()
            });
        }
        // If still high contradiction density, add edge pruning
        if (metrics.contradiction_density > this.thresholds.contradiction_density * 1.5) {
            actions.push({
                type: ReorganizationType.PRUNE_EDGE,
                target: 'high_contradiction_paths',
                reason: 'Pruning high-contradiction execution paths',
                expected_impact: 0.2,
                timestamp: new Date().toISOString()
            });
        }
        return actions;
    }
    /**
     * Create actions to address validation stress
     */
    createValidationActions(_metrics, _trace) {
        const actions = [];
        // Find nodes with persistent low confidence
        const low_confidence_nodes = _trace
            .filter((step) => step.confidence < 0.3)
            .map((step) => step.node);
        const node_counts = low_confidence_nodes.reduce((counts, node) => {
            counts[node] = (counts[node] || 0) + 1;
            return counts;
        }, {});
        const worst_node = Object.entries(node_counts)
            .sort(([, a], [, b]) => b - a)[0];
        if (worst_node && worst_node[1] > _trace.length * 0.2) { // More than 20% of steps
            actions.push({
                type: ReorganizationType.DISABLE_NODE,
                target: worst_node[0],
                reason: `Node consistently produces low confidence results (${worst_node[1]} failures)`,
                expected_impact: 0.3,
                timestamp: new Date().toISOString()
            });
        }
        return actions;
    }
    /**
     * Create actions to address entropy/complexity stress
     */
    createEntropyActions(metrics, _trace) {
        const actions = [];
        // Reduce abstraction level - simplify processing
        actions.push({
            type: ReorganizationType.REDUCE_ABSTRACTION_LEVEL,
            target: 'system_wide',
            reason: `High entropy (${(metrics.trace_entropy * 100).toFixed(1)}%) - reducing abstraction complexity`,
            expected_impact: 0.3,
            timestamp: new Date().toISOString()
        });
        // If entropy is very high, prune edges
        if (metrics.trace_entropy > this.thresholds.trace_entropy_threshold * 1.5) {
            actions.push({
                type: ReorganizationType.PRUNE_EDGE,
                target: 'complex_paths',
                reason: 'Removing complex execution paths to reduce entropy',
                expected_impact: 0.2,
                timestamp: new Date().toISOString()
            });
        }
        return actions;
    }
    /**
     * Create actions to address correction loop stress
     */
    createLoopActions(_metrics, trace) {
        const actions = [];
        // Identify nodes involved in loops
        const loop_nodes = this.identifyLoopNodes(trace);
        loop_nodes.forEach(node_id => {
            actions.push({
                type: ReorganizationType.DISABLE_NODE,
                target: node_id,
                reason: 'Node involved in correction loops - temporarily disabling',
                expected_impact: 0.4,
                timestamp: new Date().toISOString()
            });
        });
        return actions;
    }
    /**
     * Create actions to address trace length stress
     */
    createLengthActions(metrics, _trace) {
        const actions = [];
        // Prune edges to reduce path complexity
        actions.push({
            type: ReorganizationType.PRUNE_EDGE,
            target: 'longest_paths',
            reason: `Trace length (${metrics.trace_length}) exceeds threshold - pruning complex paths`,
            expected_impact: 0.2,
            timestamp: new Date().toISOString()
        });
        return actions;
    }
    /**
     * Create actions to address confidence stress
     */
    createConfidenceActions(metrics, _trace) {
        const actions = [];
        // Adjust confidence thresholds to be more permissive during stress
        actions.push({
            type: ReorganizationType.ADJUST_CONFIDENCE_THRESHOLD,
            target: 'system_wide',
            reason: `Low average confidence (${(metrics.average_confidence * 100).toFixed(1)}%) - adjusting thresholds`,
            expected_impact: 0.3,
            timestamp: new Date().toISOString()
        });
        return actions;
    }
    /**
     * Create a reset action as fallback
     */
    createResetAction(reason) {
        return {
            type: ReorganizationType.RESET_TRACE,
            target: 'trace_system',
            reason,
            expected_impact: 0.1,
            timestamp: new Date().toISOString()
        };
    }
    /**
     * Execute a single reorganization action
     */
    executeAction(graph, action) {
        const new_graph = {
            nodes: new Map(graph.nodes),
            edges: [...graph.edges],
            entry_points: [...graph.entry_points],
            exit_points: [...graph.exit_points]
        };
        switch (action.type) {
            case ReorganizationType.DISABLE_NODE:
                this.disableNode(new_graph, action.target);
                break;
            case ReorganizationType.ENABLE_NODE:
                this.enableNode(new_graph, action.target);
                break;
            case ReorganizationType.PRUNE_EDGE:
                this.pruneEdges(new_graph, action.target);
                break;
            case ReorganizationType.ADJUST_CONFIDENCE_THRESHOLD:
                // This would typically be handled by the executor, not the graph
                console.log(`Adjusted confidence threshold: ${action.reason}`);
                break;
            case ReorganizationType.REDUCE_ABSTRACTION_LEVEL:
                this.reduceAbstractionLevel(new_graph);
                break;
            case ReorganizationType.RESET_TRACE:
                // This would typically reset trace state, not modify graph
                console.log(`Trace reset: ${action.reason}`);
                break;
            default:
                console.warn(`Unknown reorganization action type: ${action.type}`);
        }
        return new_graph;
    }
    /**
     * Disable a node (remove from graph)
     */
    disableNode(graph, node_id) {
        if (graph.nodes.has(node_id)) {
            graph.nodes.delete(node_id);
            // Remove all edges involving this node
            graph.edges = graph.edges.filter(edge => edge.from !== node_id && edge.to !== node_id);
            // Remove from entry/exit points
            graph.entry_points = graph.entry_points.filter(id => id !== node_id);
            graph.exit_points = graph.exit_points.filter(id => id !== node_id);
            console.log(`Disabled node: ${node_id}`);
        }
    }
    /**
     * Enable a node (would typically re-add from a disabled pool)
     */
    enableNode(_graph, node_id) {
        // In a real implementation, this would restore a previously disabled node
        console.log(`Enabled node: ${node_id} (not implemented in this demo)`);
    }
    /**
     * Prune edges based on criteria
     */
    pruneEdges(graph, criteria) {
        switch (criteria) {
            case 'high_contradiction_paths':
                // Remove edges that create cycles or complex paths
                this.removeCyclicEdges(graph);
                break;
            case 'complex_paths':
                // Remove edges to reduce complexity
                if (graph.edges.length > 10) {
                    graph.edges = graph.edges.slice(0, Math.floor(graph.edges.length * 0.7));
                }
                break;
            case 'longest_paths':
                // Remove some edges to shorten paths
                const edges_to_remove = Math.min(3, Math.floor(graph.edges.length * 0.2));
                graph.edges = graph.edges.slice(edges_to_remove);
                break;
            default:
                // Remove 20% of edges as fallback
                const remove_count = Math.floor(graph.edges.length * 0.2);
                graph.edges = graph.edges.slice(remove_count);
        }
        console.log(`Pruned edges (${criteria}): removed ${graph.edges.length} edges`);
    }
    /**
     * Remove edges that create cycles
     */
    removeCyclicEdges(graph) {
        // Simple cycle detection - remove edges that could create cycles
        const node_degrees = new Map();
        // Count outgoing edges per node
        graph.edges.forEach(edge => {
            node_degrees.set(edge.from, (node_degrees.get(edge.from) || 0) + 1);
        });
        // Remove edges from high-degree nodes to reduce cycles
        const high_degree_nodes = Array.from(node_degrees.entries())
            .filter(([, degree]) => degree > 2)
            .map(([node]) => node);
        if (high_degree_nodes.length > 0) {
            graph.edges = graph.edges.filter(edge => !high_degree_nodes.includes(edge.from) ||
                Math.random() > 0.5 // Randomly keep some edges
            );
        }
    }
    /**
     * Reduce abstraction level (simplify processing)
     */
    reduceAbstractionLevel(_graph) {
        // In a real implementation, this would modify node configurations
        // For demo purposes, we'll just log the action
        console.log('Reduced abstraction level: simplified processing requirements');
    }
    /**
     * Count contradictions per node
     */
    countNodeContradictions(trace) {
        const counts = {};
        trace.forEach(step => {
            if (step.assumptions.some(assumption => assumption.toLowerCase().includes('contradiction'))) {
                counts[step.node] = (counts[step.node] || 0) + 1;
            }
        });
        return counts;
    }
    /**
     * Identify nodes involved in correction loops
     */
    identifyLoopNodes(trace) {
        const loop_nodes = new Set();
        // Look for repeating node patterns
        for (let i = 0; i < trace.length - 6; i++) {
            for (let j = i + 3; j < i + 6 && j < trace.length; j++) {
                if (trace[i].node === trace[j].node &&
                    trace[i + 1]?.node === trace[j + 1]?.node) {
                    loop_nodes.add(trace[i].node);
                    loop_nodes.add(trace[i + 1].node);
                }
            }
        }
        return Array.from(loop_nodes);
    }
    /**
     * Assess the risk level of a reorganization plan
     */
    assessRiskLevel(actions) {
        const disable_count = actions.filter(a => a.type === ReorganizationType.DISABLE_NODE).length;
        const edge_prune_count = actions.filter(a => a.type === ReorganizationType.PRUNE_EDGE).length;
        const reset_count = actions.filter(a => a.type === ReorganizationType.RESET_TRACE).length;
        if (reset_count > 0 || disable_count > 3) {
            return ReorganizationRisk.CRITICAL;
        }
        else if (disable_count > 1 || edge_prune_count > 2) {
            return ReorganizationRisk.HIGH;
        }
        else if (disable_count > 0 || edge_prune_count > 0) {
            return ReorganizationRisk.MEDIUM;
        }
        else {
            return ReorganizationRisk.LOW;
        }
    }
    /**
     * Get reorganization history
     */
    getReorganizationHistory() {
        return [...this.reorganization_history];
    }
    /**
     * Generate a reorganization report
     */
    generateReport(metrics, plan) {
        let report = '=== COGNITIVE REORGANIZATION REPORT ===\n\n';
        report += `Current Stress Level: ${(MetricsUtils.calculateStressLevel(metrics, this.thresholds) * 100).toFixed(1)}%\n`;
        report += `Primary Stress Source: ${MetricsUtils.identifyPrimaryStressSource(metrics, this.thresholds)}\n\n`;
        if (plan) {
            report += `REORGANIZATION PLAN:\n`;
            report += `Risk Level: ${plan.risk_level.toUpperCase()}\n`;
            report += `Expected Stress Reduction: ${(plan.expected_stress_reduction * 100).toFixed(1)}%\n\n`;
            report += `Actions:\n`;
            plan.actions.forEach((action, index) => {
                report += `  ${index + 1}. ${action.type.replace('_', ' ').toUpperCase()}: ${action.target}\n`;
                report += `     Reason: ${action.reason}\n`;
                report += `     Expected Impact: ${(action.expected_impact * 100).toFixed(1)}%\n\n`;
            });
            report += `Reasoning:\n`;
            plan.reasoning.forEach(reason => {
                report += `  - ${reason}\n`;
            });
        }
        else {
            report += `No reorganization needed at this time.\n`;
        }
        report += `\nHistorical Reorganizations: ${this.reorganization_history.length}\n`;
        return report;
    }
}
//# sourceMappingURL=index.js.map