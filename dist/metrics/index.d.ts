import { CognitiveTraceObject, StressMetrics, StressThresholds, TraceAnalysis } from '../types/index.js';
/**
 * Core metrics analyzer for ORTHOS stress monitoring
 * Calculates various stress indicators from execution traces
 */
export declare class StressMetricsAnalyzer {
    private thresholds;
    constructor(thresholds: StressThresholds);
    /**
     * Analyze a trace and compute comprehensive stress metrics
     */
    analyzeStress(trace: CognitiveTraceObject[]): StressMetrics;
    /**
     * Check if current metrics exceed stress thresholds
     */
    shouldReorganize(metrics: StressMetrics): boolean;
    /**
     * Perform comprehensive trace analysis
     */
    analyzeTrace(trace: CognitiveTraceObject[]): TraceAnalysis;
    /**
     * Calculate trace entropy - measures disorder/information complexity
     * Higher entropy indicates more complex, potentially stressed behavior
     */
    private calculateTraceEntropy;
    /**
     * Detect correction loops - repeated patterns indicating the system
     * is stuck trying to correct itself
     */
    private detectCorrectionLoops;
    /**
     * Find repeating patterns between two positions in the trace
     */
    private findRepeatingPattern;
    /**
     * Identify validation failures from trace patterns
     */
    private identifyValidationFailures;
    /**
     * Calculate confidence statistics across the trace
     */
    private calculateConfidenceStats;
    /**
     * Detect temporal patterns in the trace
     */
    private detectTemporalPatterns;
    /**
     * Analyze trend in a numerical series
     */
    private analyzeTrend;
    /**
     * Analyze trend in trace complexity
     */
    private analyzeComplexityTrend;
    /**
     * Calculate Shannon entropy of a numerical distribution
     */
    private calculateShannonEntropy;
}
/**
 * Utility functions for metrics analysis
 */
export declare class MetricsUtils {
    /**
     * Calculate overall stress level from metrics
     */
    static calculateStressLevel(metrics: StressMetrics, thresholds: StressThresholds): number;
    /**
     * Identify the most stressed component
     */
    static identifyPrimaryStressSource(metrics: StressMetrics, thresholds: StressThresholds): string;
    /**
     * Generate stress report
     */
    static generateStressReport(metrics: StressMetrics, thresholds: StressThresholds): string;
}
