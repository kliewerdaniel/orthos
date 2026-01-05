/**
 * Core metrics analyzer for ORTHOS stress monitoring
 * Calculates various stress indicators from execution traces
 */
export class StressMetricsAnalyzer {
    thresholds;
    constructor(thresholds) {
        this.thresholds = thresholds;
    }
    /**
     * Analyze a trace and compute comprehensive stress metrics
     */
    analyzeStress(trace) {
        const analysis = this.analyzeTrace(trace);
        return {
            contradiction_density: analysis.correction_loops.length / Math.max(trace.length, 1),
            failed_validations: analysis.validation_failures.length,
            trace_entropy: analysis.entropy,
            correction_loops: analysis.correction_loops.length,
            average_confidence: analysis.confidence_distribution.mean,
            trace_length: trace.length,
            timestamp: new Date().toISOString()
        };
    }
    /**
     * Check if current metrics exceed stress thresholds
     */
    shouldReorganize(metrics) {
        return (metrics.contradiction_density > this.thresholds.contradiction_density ||
            (metrics.failed_validations / Math.max(metrics.trace_length, 1)) > this.thresholds.failed_validation_rate ||
            metrics.trace_entropy > this.thresholds.trace_entropy_threshold ||
            (metrics.correction_loops / Math.max(metrics.trace_length, 1)) > this.thresholds.correction_loop_threshold ||
            metrics.trace_length > this.thresholds.max_trace_length ||
            metrics.average_confidence < this.thresholds.min_confidence_threshold);
    }
    /**
     * Perform comprehensive trace analysis
     */
    analyzeTrace(trace) {
        return {
            entropy: this.calculateTraceEntropy(trace),
            correction_loops: this.detectCorrectionLoops(trace),
            validation_failures: this.identifyValidationFailures(trace),
            confidence_distribution: this.calculateConfidenceStats(trace),
            temporal_patterns: this.detectTemporalPatterns(trace)
        };
    }
    /**
     * Calculate trace entropy - measures disorder/information complexity
     * Higher entropy indicates more complex, potentially stressed behavior
     */
    calculateTraceEntropy(trace) {
        if (trace.length === 0)
            return 0.0;
        // Analyze confidence distribution entropy
        const confidences = trace.map(step => step.confidence);
        const entropy = this.calculateShannonEntropy(confidences);
        // Factor in trace length growth (longer traces = higher entropy)
        const length_factor = Math.min(trace.length / 10, 1.0); // Cap at 1.0
        // Factor in assumption complexity
        const assumption_complexity = trace.reduce((sum, step) => sum + step.assumptions.length, 0) / trace.length;
        const assumption_factor = Math.min(assumption_complexity / 3, 1.0); // Cap at 1.0
        return Math.min((entropy + length_factor + assumption_factor) / 3, 1.0);
    }
    /**
     * Detect correction loops - repeated patterns indicating the system
     * is stuck trying to correct itself
     */
    detectCorrectionLoops(trace) {
        const loops = [];
        const min_loop_length = 3;
        for (let i = 0; i < trace.length - min_loop_length * 2; i++) {
            for (let j = i + min_loop_length; j < trace.length - min_loop_length; j++) {
                const pattern_length = this.findRepeatingPattern(trace, i, j, min_loop_length);
                if (pattern_length > 0) {
                    loops.push({
                        start_step: i,
                        end_step: j + pattern_length,
                        pattern: `Repeating pattern of length ${pattern_length}`,
                        severity: Math.min(pattern_length / 5, 1.0) // Longer patterns = higher severity
                    });
                    i = j + pattern_length; // Skip ahead
                    break;
                }
            }
        }
        return loops;
    }
    /**
     * Find repeating patterns between two positions in the trace
     */
    findRepeatingPattern(trace, start1, start2, min_length) {
        let max_length = 0;
        for (let length = min_length; length <= 5; length++) { // Check patterns up to length 5
            if (start1 + length > trace.length || start2 + length > trace.length)
                break;
            let matches = true;
            for (let i = 0; i < length; i++) {
                const step1 = trace[start1 + i];
                const step2 = trace[start2 + i];
                // Compare key properties (not timestamps)
                if (step1.node !== step2.node ||
                    step1.confidence !== step2.confidence ||
                    JSON.stringify(step1.outputs) !== JSON.stringify(step2.outputs)) {
                    matches = false;
                    break;
                }
            }
            if (matches) {
                max_length = length;
            }
            else {
                break; // No point checking longer patterns
            }
        }
        return max_length;
    }
    /**
     * Identify validation failures from trace patterns
     */
    identifyValidationFailures(trace) {
        const failures = [];
        trace.forEach((step, index) => {
            // Look for confidence drops (indicating validation failures)
            if (step.confidence < 0.5) {
                failures.push({
                    step: index,
                    node_id: step.node,
                    failure_type: 'low_confidence',
                    impact: 1.0 - step.confidence
                });
            }
            // Look for assumptions that indicate validation issues
            const validation_keywords = ['failed', 'invalid', 'contradiction', 'inconsistent'];
            const has_validation_failure = step.assumptions.some(assumption => validation_keywords.some(keyword => assumption.toLowerCase().includes(keyword)));
            if (has_validation_failure) {
                failures.push({
                    step: index,
                    node_id: step.node,
                    failure_type: 'validation_assumption',
                    impact: 0.3 // Moderate impact
                });
            }
        });
        return failures;
    }
    /**
     * Calculate confidence statistics across the trace
     */
    calculateConfidenceStats(trace) {
        if (trace.length === 0) {
            return {
                mean: 1.0,
                median: 1.0,
                std_dev: 0.0,
                min: 1.0,
                max: 1.0,
                distribution: { '1.0': 1 }
            };
        }
        const confidences = trace.map(step => step.confidence);
        const sorted = [...confidences].sort((a, b) => a - b);
        const mean = confidences.reduce((sum, c) => sum + c, 0) / confidences.length;
        const median = sorted[Math.floor(sorted.length / 2)];
        // Calculate standard deviation
        const variance = confidences.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) / confidences.length;
        const std_dev = Math.sqrt(variance);
        // Create distribution buckets
        const distribution = {};
        confidences.forEach(confidence => {
            const bucket = Math.floor(confidence * 10) / 10; // Round to nearest 0.1
            const key = bucket.toFixed(1);
            distribution[key] = (distribution[key] || 0) + 1;
        });
        return {
            mean,
            median,
            std_dev,
            min: Math.min(...confidences),
            max: Math.max(...confidences),
            distribution
        };
    }
    /**
     * Detect temporal patterns in the trace
     */
    detectTemporalPatterns(trace) {
        if (trace.length < 3)
            return [];
        const patterns = [];
        // Analyze confidence trend
        const confidence_trend = this.analyzeTrend(trace.map(s => s.confidence));
        if (Math.abs(confidence_trend.significance) > 0.3) {
            patterns.push({
                pattern_type: 'confidence_trend',
                frequency: 1.0, // Always present
                trend: confidence_trend.direction,
                significance: Math.abs(confidence_trend.significance)
            });
        }
        // Analyze entropy trend (complexity increasing/decreasing)
        const entropy_trend = this.analyzeComplexityTrend(trace);
        if (entropy_trend.significance > 0.3) {
            patterns.push({
                pattern_type: 'complexity_trend',
                frequency: 1.0,
                trend: entropy_trend.direction,
                significance: entropy_trend.significance
            });
        }
        return patterns;
    }
    /**
     * Analyze trend in a numerical series
     */
    analyzeTrend(values) {
        if (values.length < 3) {
            return { direction: 'stable', significance: 0.0 };
        }
        // Simple linear regression slope
        const n = values.length;
        const sum_x = (n * (n - 1)) / 2;
        const sum_y = values.reduce((sum, y) => sum + y, 0);
        const sum_xy = values.reduce((sum, y, x) => sum + x * y, 0);
        const sum_xx = (n * (n - 1) * (2 * n - 1)) / 6;
        const slope = (n * sum_xy - sum_x * sum_y) / (n * sum_xx - sum_x * sum_x);
        const significance = Math.min(Math.abs(slope) * 10, 1.0); // Scale and cap
        let direction;
        if (slope > 0.01) {
            direction = 'increasing';
        }
        else if (slope < -0.01) {
            direction = 'decreasing';
        }
        else {
            direction = 'stable';
        }
        return { direction, significance };
    }
    /**
     * Analyze trend in trace complexity
     */
    analyzeComplexityTrend(trace) {
        // Measure complexity by output size and assumption count
        const complexities = trace.map(step => JSON.stringify(step.outputs).length + step.assumptions.length);
        return this.analyzeTrend(complexities);
    }
    /**
     * Calculate Shannon entropy of a numerical distribution
     */
    calculateShannonEntropy(values) {
        if (values.length === 0)
            return 0.0;
        // Create histogram with 10 bins
        const bins = {};
        values.forEach(value => {
            const bin = Math.floor(value * 10) / 10; // 0.0, 0.1, 0.2, ..., 1.0
            bins[bin] = (bins[bin] || 0) + 1;
        });
        let entropy = 0.0;
        const total = values.length;
        Object.values(bins).forEach(count => {
            const probability = count / total;
            entropy -= probability * Math.log2(probability);
        });
        // Normalize to 0-1 range
        return Math.min(entropy / 3.32, 1.0); // Max entropy for 10 bins is ~3.32
    }
}
/**
 * Utility functions for metrics analysis
 */
export class MetricsUtils {
    /**
     * Calculate overall stress level from metrics
     */
    static calculateStressLevel(metrics, thresholds) {
        let stress_level = 0.0;
        // Normalize each metric against its threshold
        stress_level += Math.max(0, metrics.contradiction_density / thresholds.contradiction_density);
        stress_level += Math.max(0, (metrics.failed_validations / Math.max(metrics.trace_length, 1)) / thresholds.failed_validation_rate);
        stress_level += Math.max(0, metrics.trace_entropy / thresholds.trace_entropy_threshold);
        stress_level += Math.max(0, (metrics.correction_loops / Math.max(metrics.trace_length, 1)) / thresholds.correction_loop_threshold);
        stress_level += Math.max(0, metrics.trace_length / thresholds.max_trace_length);
        stress_level += Math.max(0, (1.0 - metrics.average_confidence) / (1.0 - thresholds.min_confidence_threshold));
        return Math.min(stress_level / 6, 1.0); // Average and cap at 1.0
    }
    /**
     * Identify the most stressed component
     */
    static identifyPrimaryStressSource(metrics, thresholds) {
        const stresses = {
            contradiction: metrics.contradiction_density / thresholds.contradiction_density,
            validation: (metrics.failed_validations / Math.max(metrics.trace_length, 1)) / thresholds.failed_validation_rate,
            entropy: metrics.trace_entropy / thresholds.trace_entropy_threshold,
            loops: (metrics.correction_loops / Math.max(metrics.trace_length, 1)) / thresholds.correction_loop_threshold,
            length: metrics.trace_length / thresholds.max_trace_length,
            confidence: (1.0 - metrics.average_confidence) / (1.0 - thresholds.min_confidence_threshold)
        };
        const max_stress = Math.max(...Object.values(stresses));
        const primary_source = Object.entries(stresses).find(([, stress]) => stress === max_stress)?.[0];
        return primary_source || 'unknown';
    }
    /**
     * Generate stress report
     */
    static generateStressReport(metrics, thresholds) {
        const stress_level = this.calculateStressLevel(metrics, thresholds);
        const primary_source = this.identifyPrimaryStressSource(metrics, thresholds);
        let report = `Stress Level: ${(stress_level * 100).toFixed(1)}%\n`;
        report += `Primary Source: ${primary_source}\n\n`;
        report += `Metrics:\n`;
        report += `- Contradiction Density: ${(metrics.contradiction_density * 100).toFixed(1)}%\n`;
        report += `- Failed Validations: ${metrics.failed_validations}\n`;
        report += `- Trace Entropy: ${(metrics.trace_entropy * 100).toFixed(1)}%\n`;
        report += `- Correction Loops: ${metrics.correction_loops}\n`;
        report += `- Average Confidence: ${(metrics.average_confidence * 100).toFixed(1)}%\n`;
        report += `- Trace Length: ${metrics.trace_length}\n`;
        if (stress_level > 0.7) {
            report += `\n⚠️  HIGH STRESS - Reorganization recommended`;
        }
        else if (stress_level > 0.4) {
            report += `\n⚡ MODERATE STRESS - Monitor closely`;
        }
        else {
            report += `\n✅ LOW STRESS - System operating normally`;
        }
        return report;
    }
}
//# sourceMappingURL=index.js.map