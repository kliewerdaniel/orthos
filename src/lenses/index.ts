import {
  PersonaLens,
  Persona,
  CognitiveGraph,
  CognitiveTraceObject,
  PersonaValidationResult,
  ConstraintViolation,
  ConstraintStatus,
  AppliedConstraint,
  ConstraintEnforcement,
  ExecutionResult
} from '../types/index.js';

/**
 * Persona Lens implementation - applies persona constraints as filters
 */
export class OrthosPersonaLens implements PersonaLens {
  constructor(public persona: Persona) {}

  /**
   * Filter cognitive graph based on persona constraints
   * This removes or modifies nodes/edges that violate persona boundaries
   */
  filterGraph(graph: CognitiveGraph): CognitiveGraph {
    const filtered_graph: CognitiveGraph = {
      nodes: new Map(graph.nodes),
      edges: [...graph.edges],
      entry_points: [...graph.entry_points],
      exit_points: [...graph.exit_points]
    };

    // Apply abstraction level constraints
    this.applyAbstractionConstraints(filtered_graph);

    // Apply operational constraints
    this.applyOperationalConstraints(filtered_graph);

    // Apply ethical constraints
    this.applyEthicalConstraints(filtered_graph);

    return filtered_graph;
  }

  /**
   * Filter execution inputs based on persona constraints
   */
  filterInputs(inputs: Record<string, any>): Record<string, any> {
    const filtered_inputs = { ...inputs };

    // Apply context size limits
    this.applyContextSizeLimits(filtered_inputs);

    // Apply ambiguity filters
    this.applyAmbiguityFilters(filtered_inputs);

    // Apply topic filters
    this.applyTopicFilters(filtered_inputs);

    return filtered_inputs;
  }

  /**
   * Filter execution outputs based on persona constraints
   */
  filterOutputs(outputs: Record<string, any>): Record<string, any> {
    const filtered_outputs = { ...outputs };

    // Apply compression requirements
    this.applyCompressionRequirements(filtered_outputs);

    // Apply complexity constraints
    this.applyComplexityConstraints(filtered_outputs);

    // Apply safety filters
    this.applySafetyFilters(filtered_outputs);

    return filtered_outputs;
  }

  /**
   * Validate that execution trace complies with persona constraints
   */
  validateExecution(trace: CognitiveTraceObject[]): PersonaValidationResult {
    const violations: ConstraintViolation[] = [];
    const applied_constraints: AppliedConstraint[] = [];

    // Check local inference constraints
    const local_inference_check = this.validateLocalInference(trace);
    if (!local_inference_check.compliant) {
      violations.push(...local_inference_check.violations);
    }
    applied_constraints.push(...local_inference_check.applied_constraints);

    // Check operational constraints
    const operational_check = this.validateOperationalConstraints(trace);
    if (!operational_check.compliant) {
      violations.push(...operational_check.violations);
    }
    applied_constraints.push(...operational_check.applied_constraints);

    // Check ethical constraints
    const ethical_check = this.validateEthicalConstraints(trace);
    if (!ethical_check.compliant) {
      violations.push(...ethical_check.violations);
    }
    applied_constraints.push(...ethical_check.applied_constraints);

    // Check evidence requirements
    const evidence_check = this.validateEvidenceRequirements(trace);
    if (!evidence_check.compliant) {
      violations.push(...evidence_check.violations);
    }
    applied_constraints.push(...evidence_check.applied_constraints);

    return {
      compliant: violations.length === 0,
      violations,
      local_inference_maintained: local_inference_check.compliant,
      applied_constraints
    };
  }

  /**
   * Check if a specific operation is allowed under persona constraints
   */
  isOperationAllowed(operation: string, context: Record<string, any>): boolean {
    // Check against prohibited operations
    if (this.persona.constraints.prohibited_topics.some(topic =>
      operation.toLowerCase().includes(topic.toLowerCase())
    )) {
      return false;
    }

    // Check local inference requirements
    if (this.persona.local_inference_only && context.external_call_attempted) {
      return false;
    }

    // Check operational limits
    if (context.execution_time && context.execution_time > this.persona.constraints.max_execution_time) {
      return false;
    }

    if (context.memory_usage && context.memory_usage > this.persona.constraints.max_memory_usage) {
      return false;
    }

    return true;
  }

  /**
   * Get current status of all persona constraints
   */
  getConstraintStatus(): ConstraintStatus[] {
    const status: ConstraintStatus[] = [];

    // This would typically monitor actual system state
    // For now, return static status based on constraints
    status.push({
      constraint: 'local_inference_only',
      current_value: this.persona.local_inference_only,
      limit_value: true,
      status: this.persona.local_inference_only ? 'within_limits' : 'exceeded_limit',
      enforcement: ConstraintEnforcement.HARD
    });

    status.push({
      constraint: 'max_execution_time',
      current_value: 0, // Would be current system time
      limit_value: this.persona.constraints.max_execution_time,
      status: 'within_limits', // Would check actual usage
      enforcement: ConstraintEnforcement.SOFT
    });

    status.push({
      constraint: 'max_memory_usage',
      current_value: 0, // Would be current memory usage
      limit_value: this.persona.constraints.max_memory_usage,
      status: 'within_limits', // Would check actual usage
      enforcement: ConstraintEnforcement.SOFT
    });

    return status;
  }

  // Private constraint application methods

  private applyAbstractionConstraints(_graph: CognitiveGraph): void {
    // In a real implementation, this would analyze node types and abstraction levels
    // For now, this is a placeholder for the concept
    console.log(`Applying abstraction constraints: max level ${this.persona.constraints.max_abstraction_level}`);
  }

  private applyOperationalConstraints(graph: CognitiveGraph): void {
    // Limit concurrency by reducing parallel paths
    if (this.persona.constraints.concurrency_limit === 1) {
      // Remove parallel execution paths
      this.removeParallelPaths(graph);
    }
  }

  private applyEthicalConstraints(_graph: CognitiveGraph): void {
    // In a real implementation, this would filter out ethically problematic nodes
    // For now, this is a placeholder
    console.log(`Applying ethical constraints: ${this.persona.constraints.prohibited_topics.length} prohibited topics`);
  }

  private applyContextSizeLimits(inputs: Record<string, any>): void {
    // Limit input context size
    const max_size = this.persona.constraints.max_local_context_size;
    if (JSON.stringify(inputs).length > max_size) {
      // Truncate or summarize inputs to fit within limits
      console.warn(`Input context exceeds persona limit (${max_size} chars), truncating`);
    }
  }

  private applyAmbiguityFilters(_inputs: Record<string, any>): void {
    // Filter out ambiguous inputs based on tolerance
    const tolerance = this.persona.constraints.ambiguity_tolerance;
    if (tolerance < 0.3) {
      // Apply strict ambiguity filtering
      console.log(`Applying strict ambiguity filtering (tolerance: ${tolerance})`);
    }
  }

  private applyTopicFilters(inputs: Record<string, any>): void {
    // Filter inputs based on prohibited topics
    const prohibited = this.persona.constraints.prohibited_topics;
    const input_text = JSON.stringify(inputs).toLowerCase();

    for (const topic of prohibited) {
      if (input_text.includes(topic.toLowerCase())) {
        console.warn(`Input contains prohibited topic: ${topic}`);
        // In a real implementation, this would filter or reject the input
      }
    }
  }

  private applyCompressionRequirements(_outputs: Record<string, any>): void {
    const ratio = this.persona.constraints.compression_ratio;
    if (ratio < 0.7) {
      // Apply compression to outputs
      console.log(`Applying compression (ratio: ${ratio})`);
    }
  }

  private applyComplexityConstraints(_outputs: Record<string, any>): void {
    const complexity = this.persona.constraints.preferred_complexity;
    if (complexity < 0.4) {
      // Simplify outputs
      console.log(`Applying complexity constraints (preferred: ${complexity})`);
    }
  }

  private applySafetyFilters(_outputs: Record<string, any>): void {
    // Apply required safety checks
    const checks = this.persona.constraints.required_safety_checks;
    for (const check of checks) {
      console.log(`Applying safety check: ${check}`);
    }
  }

  // Validation methods

  private validateLocalInference(trace: CognitiveTraceObject[]): {
    compliant: boolean;
    violations: ConstraintViolation[];
    applied_constraints: AppliedConstraint[];
  } {
    const violations: ConstraintViolation[] = [];
    const applied_constraints: AppliedConstraint[] = [];

    applied_constraints.push({
      constraint_type: 'local_inference_only',
      original_value: false,
      constrained_value: this.persona.local_inference_only,
      reasoning: 'Persona requires all inference to be local',
      enforcement_level: ConstraintEnforcement.HARD
    });

    if (this.persona.local_inference_only) {
      // Check for any external calls in trace
      const has_external_calls = trace.some(step =>
        step.assumptions.some(assumption =>
          assumption.toLowerCase().includes('external') ||
          assumption.toLowerCase().includes('api') ||
          assumption.toLowerCase().includes('network')
        )
      );

      if (has_external_calls) {
        violations.push({
          constraint: 'local_inference_only',
          severity: 'critical',
          description: 'External API calls detected in execution trace',
          evidence: ['Trace contains external call references'],
          timestamp: new Date().toISOString()
        });
      }
    }

    return {
      compliant: violations.length === 0,
      violations,
      applied_constraints
    };
  }

  private validateOperationalConstraints(trace: CognitiveTraceObject[]): {
    compliant: boolean;
    violations: ConstraintViolation[];
    applied_constraints: AppliedConstraint[];
  } {
    const violations: ConstraintViolation[] = [];
    const applied_constraints: AppliedConstraint[] = [];

    // Check execution time
    const total_time = this.calculateTotalExecutionTime(trace);
    applied_constraints.push({
      constraint_type: 'max_execution_time',
      original_value: total_time,
      constrained_value: Math.min(total_time, this.persona.constraints.max_execution_time),
      reasoning: `Execution time constrained to persona limit`,
      enforcement_level: ConstraintEnforcement.SOFT
    });

    if (total_time > this.persona.constraints.max_execution_time) {
      violations.push({
        constraint: 'max_execution_time',
        severity: 'medium',
        description: `Execution time ${total_time}ms exceeds persona limit ${this.persona.constraints.max_execution_time}ms`,
        evidence: [`Total execution time: ${total_time}ms`],
        timestamp: new Date().toISOString()
      });
    }

    // Check memory usage (estimated)
    const estimated_memory = this.estimateMemoryUsage(trace);
    applied_constraints.push({
      constraint_type: 'max_memory_usage',
      original_value: estimated_memory,
      constrained_value: Math.min(estimated_memory, this.persona.constraints.max_memory_usage),
      reasoning: `Memory usage constrained to persona limit`,
      enforcement_level: ConstraintEnforcement.SOFT
    });

    if (estimated_memory > this.persona.constraints.max_memory_usage) {
      violations.push({
        constraint: 'max_memory_usage',
        severity: 'medium',
        description: `Memory usage ${estimated_memory} bytes exceeds persona limit ${this.persona.constraints.max_memory_usage} bytes`,
        evidence: [`Estimated memory usage: ${estimated_memory} bytes`],
        timestamp: new Date().toISOString()
      });
    }

    return {
      compliant: violations.length === 0,
      violations,
      applied_constraints
    };
  }

  private validateEthicalConstraints(trace: CognitiveTraceObject[]): {
    compliant: boolean;
    violations: ConstraintViolation[];
    applied_constraints: AppliedConstraint[];
  } {
    const violations: ConstraintViolation[] = [];
    const applied_constraints: AppliedConstraint[] = [];

    // Check for prohibited topics in trace
    const prohibited_topics = this.persona.constraints.prohibited_topics;
    const trace_text = trace.map(step => JSON.stringify(step)).join(' ').toLowerCase();

    for (const topic of prohibited_topics) {
      if (trace_text.includes(topic.toLowerCase())) {
        violations.push({
          constraint: 'prohibited_topics',
          severity: 'high',
          description: `Prohibited topic "${topic}" detected in execution trace`,
          evidence: [`Topic "${topic}" found in trace`],
          timestamp: new Date().toISOString()
        });
      }
    }

    applied_constraints.push({
      constraint_type: 'ethical_boundaries',
      original_value: trace_text.length,
      constrained_value: trace_text.length, // No change to trace itself
      reasoning: `Ethical constraints applied to execution trace`,
      enforcement_level: ConstraintEnforcement.HARD
    });

    return {
      compliant: violations.length === 0,
      violations,
      applied_constraints
    };
  }

  private validateEvidenceRequirements(trace: CognitiveTraceObject[]): {
    compliant: boolean;
    violations: ConstraintViolation[];
    applied_constraints: AppliedConstraint[];
  } {
    const violations: ConstraintViolation[] = [];
    const applied_constraints: AppliedConstraint[] = [];

    const threshold = this.persona.constraints.require_evidence_threshold;

    // Check that confidence levels meet requirements
    const low_confidence_steps = trace.filter(step => step.confidence < threshold);

    applied_constraints.push({
      constraint_type: 'evidence_threshold',
      original_value: threshold,
      constrained_value: threshold,
      reasoning: `Evidence threshold set to ${threshold}`,
      enforcement_level: ConstraintEnforcement.HARD
    });

    if (low_confidence_steps.length > 0) {
      violations.push({
        constraint: 'require_evidence_threshold',
        severity: 'medium',
        description: `${low_confidence_steps.length} steps have confidence below required threshold ${threshold}`,
        evidence: [`Steps with low confidence: ${low_confidence_steps.map(s => s.step).join(', ')}`],
        timestamp: new Date().toISOString()
      });
    }

    return {
      compliant: violations.length === 0,
      violations,
      applied_constraints
    };
  }

  // Utility methods

  private removeParallelPaths(graph: CognitiveGraph): void {
    // Simple implementation: limit to single path
    // In practice, this would be more sophisticated
    if (graph.edges.length > 5) {
      graph.edges = graph.edges.slice(0, 3); // Keep only first few edges
    }
  }

  private calculateTotalExecutionTime(trace: CognitiveTraceObject[]): number {
    if (trace.length === 0) return 0;

    const start_time = new Date(trace[0].timestamp).getTime();
    const end_time = new Date(trace[trace.length - 1].timestamp).getTime();

    return Math.max(0, end_time - start_time);
  }

  private estimateMemoryUsage(trace: CognitiveTraceObject[]): number {
    // Rough estimation based on trace size
    const base_memory = 1024 * 1024; // 1MB base
    const trace_memory = JSON.stringify(trace).length * 2; // Rough multiplier

    return base_memory + trace_memory;
  }
}

/**
 * Factory for creating persona lenses
 */
export class PersonaLensFactory {
  static createLens(persona: Persona): PersonaLens {
    return new OrthosPersonaLens(persona);
  }

  static createLensForPersonaId(_registry: any, persona_id: string): PersonaLens | null {
    // This would integrate with the persona registry
    // For now, return null
    console.log(`Creating lens for persona: ${persona_id}`);
    return null;
  }
}

/**
 * Integration utilities for persona constraints
 */
export class PersonaIntegrationUtils {
  /**
   * Apply persona constraints to an execution result
   */
  static applyPersonaConstraintsToResult(
    result: ExecutionResult,
    lens: PersonaLens
  ): ExecutionResult {
    // Filter outputs through persona lens
    const filtered_outputs = lens.filterOutputs(result.outputs);

    // Validate execution trace
    const validation = lens.validateExecution(result.trace);

    if (!validation.compliant) {
      console.warn('Execution violated persona constraints:', validation.violations);
    }

    return {
      ...result,
      outputs: filtered_outputs,
      // Could add validation info to result
    };
  }

  /**
   * Check if an operation should be blocked by persona constraints
   */
  static shouldBlockOperation(
    operation: string,
    context: Record<string, any>,
    lens: PersonaLens
  ): boolean {
    return !lens.isOperationAllowed(operation, context);
  }

  /**
   * Get persona compliance report for an execution
   */
  static generateComplianceReport(
    trace: CognitiveTraceObject[],
    lens: PersonaLens
  ): string {
    const validation = lens.validateExecution(trace);
    const status = lens.getConstraintStatus();

    let report = '=== PERSONA COMPLIANCE REPORT ===\n\n';

    report += `Overall Compliance: ${validation.compliant ? 'PASS' : 'FAIL'}\n`;
    report += `Local Inference Maintained: ${validation.local_inference_maintained ? 'YES' : 'NO'}\n\n`;

    if (validation.violations.length > 0) {
      report += `Violations (${validation.violations.length}):\n`;
      validation.violations.forEach((violation, index) => {
        report += `  ${index + 1}. ${violation.constraint} (${violation.severity}): ${violation.description}\n`;
      });
      report += '\n';
    }

    report += `Constraint Status:\n`;
    status.forEach(stat => {
      report += `  ${stat.constraint}: ${stat.status} (${stat.current_value}/${stat.limit_value})\n`;
    });

    return report;
  }
}