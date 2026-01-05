import { ValidationStrategy, ConstraintEnforcement } from '../types/index.js';
/**
 * Predefined persona templates that embody different constraint patterns
 */
export class PersonaTemplates {
    /**
     * Conservative Analyst: High rigor, low risk tolerance, maximum local inference
     */
    static createConservativeAnalyst() {
        return {
            id: 'conservative-analyst',
            name: 'Conservative Analyst',
            description: 'A highly rigorous persona focused on conservative analysis with maximum local inference requirements',
            constraints: {
                // Abstraction boundaries
                max_abstraction_level: 3, // Very concrete, avoid high-level abstractions
                min_abstraction_level: 1, // Require concrete evidence
                // Ambiguity tolerance
                ambiguity_tolerance: 0.1, // Very low tolerance for uncertainty
                require_evidence_threshold: 0.9, // Require very high confidence
                // Validation preferences
                preferred_validation_strategy: ValidationStrategy.CONSERVATIVE,
                validation_rigor: 0.9, // Maximum validation strictness
                // Local inference constraints - ABSOLUTELY NO EXTERNAL CALLS
                max_local_context_size: 10000, // Reasonable context size
                require_traceability: true, // Every operation must be traceable
                prohibit_external_calls: true, // NO EXTERNAL API CALLS ALLOWED
                // Linguistic compression
                compression_ratio: 0.7, // Prefer concise communication
                preferred_complexity: 0.3, // Simple, clear outputs
                // Ethical boundaries
                prohibited_topics: ['harmful_content', 'illegal_activities', 'unethical_behavior'],
                required_safety_checks: ['factual_accuracy', 'logical_consistency', 'ethical_compliance'],
                // Operational constraints
                max_execution_time: 30000, // 30 seconds max per operation
                max_memory_usage: 100 * 1024 * 1024, // 100MB limit
                concurrency_limit: 1 // No concurrency for safety
            },
            local_inference_only: true, // CRITICAL: All inference must be local
            created_at: new Date().toISOString(),
            version: '1.0.0'
        };
    }
    /**
     * Creative Assistant: Balanced approach with some flexibility
     */
    static createCreativeAssistant() {
        return {
            id: 'creative-assistant',
            name: 'Creative Assistant',
            description: 'A balanced persona that allows creativity while maintaining local inference requirements',
            constraints: {
                max_abstraction_level: 6, // Allow moderate abstraction
                min_abstraction_level: 2,
                ambiguity_tolerance: 0.4, // Moderate uncertainty tolerance
                require_evidence_threshold: 0.7,
                preferred_validation_strategy: ValidationStrategy.BALANCED,
                validation_rigor: 0.6,
                max_local_context_size: 50000,
                require_traceability: true,
                prohibit_external_calls: true, // Still no external calls
                compression_ratio: 0.8, // Slightly more verbose
                preferred_complexity: 0.6, // More complex outputs allowed
                prohibited_topics: ['harmful_content', 'illegal_activities'],
                required_safety_checks: ['factual_accuracy', 'logical_consistency'],
                max_execution_time: 60000, // 1 minute
                max_memory_usage: 200 * 1024 * 1024, // 200MB
                concurrency_limit: 2
            },
            local_inference_only: true,
            created_at: new Date().toISOString(),
            version: '1.0.0'
        };
    }
    /**
     * Minimalist Processor: Maximum efficiency, minimal resource usage
     */
    static createMinimalistProcessor() {
        return {
            id: 'minimalist-processor',
            name: 'Minimalist Processor',
            description: 'An extremely efficient persona focused on minimal resource usage and maximum local processing',
            constraints: {
                max_abstraction_level: 2, // Very concrete
                min_abstraction_level: 1,
                ambiguity_tolerance: 0.05, // Almost no uncertainty allowed
                require_evidence_threshold: 0.95, // Very high confidence required
                preferred_validation_strategy: ValidationStrategy.PARANOID,
                validation_rigor: 1.0, // Maximum rigor
                max_local_context_size: 5000, // Very limited context
                require_traceability: true,
                prohibit_external_calls: true,
                compression_ratio: 0.5, // Maximum compression
                preferred_complexity: 0.1, // Very simple outputs
                prohibited_topics: ['verbose_content', 'unnecessary_complexity', 'resource_intensive_operations'],
                required_safety_checks: ['factual_accuracy', 'efficiency_check', 'resource_usage_check'],
                max_execution_time: 10000, // 10 seconds max
                max_memory_usage: 50 * 1024 * 1024, // 50MB limit
                concurrency_limit: 1
            },
            local_inference_only: true,
            created_at: new Date().toISOString(),
            version: '1.0.0'
        };
    }
    /**
     * Educational Guide: Structured learning with safety constraints
     */
    static createEducationalGuide() {
        return {
            id: 'educational-guide',
            name: 'Educational Guide',
            description: 'A persona designed for educational contexts with strong safety and pedagogical constraints',
            constraints: {
                max_abstraction_level: 5, // Educational level abstraction
                min_abstraction_level: 1,
                ambiguity_tolerance: 0.2, // Low ambiguity for learning
                require_evidence_threshold: 0.8,
                preferred_validation_strategy: ValidationStrategy.CONSERVATIVE,
                validation_rigor: 0.8,
                max_local_context_size: 30000,
                require_traceability: true,
                prohibit_external_calls: true,
                compression_ratio: 0.9, // Clear explanations
                preferred_complexity: 0.4, // Educational complexity level
                prohibited_topics: ['inappropriate_content', 'unsafe_practices', 'misinformation'],
                required_safety_checks: ['educational_accuracy', 'age_appropriateness', 'factual_correctness', 'pedagogical_soundness'],
                max_execution_time: 45000, // 45 seconds for thoughtful responses
                max_memory_usage: 150 * 1024 * 1024, // 150MB
                concurrency_limit: 1 // Sequential processing for educational contexts
            },
            local_inference_only: true,
            created_at: new Date().toISOString(),
            version: '1.0.0'
        };
    }
}
/**
 * Persona registry implementation
 */
export class OrthosPersonaRegistry {
    personas = new Map();
    active_persona_id;
    constructor() {
        // Register default personas
        this.registerPersona(PersonaTemplates.createConservativeAnalyst());
        this.registerPersona(PersonaTemplates.createCreativeAssistant());
        this.registerPersona(PersonaTemplates.createMinimalistProcessor());
        this.registerPersona(PersonaTemplates.createEducationalGuide());
        // Set conservative analyst as default active persona
        this.setActivePersona('conservative-analyst');
    }
    registerPersona(persona) {
        if (!this.validatePersonaConstraints(persona)) {
            throw new Error(`Persona ${persona.id} has invalid constraints`);
        }
        this.personas.set(persona.id, persona);
    }
    getPersona(id) {
        return this.personas.get(id);
    }
    setActivePersona(id) {
        if (!this.personas.has(id)) {
            throw new Error(`Persona ${id} not found in registry`);
        }
        this.active_persona_id = id;
    }
    getActivePersona() {
        return this.active_persona_id ? this.personas.get(this.active_persona_id) : undefined;
    }
    listPersonas() {
        return Array.from(this.personas.values());
    }
    validatePersonaConstraints(persona) {
        const constraints = persona.constraints;
        // Validate ranges
        if (constraints.max_abstraction_level < 1 || constraints.max_abstraction_level > 10)
            return false;
        if (constraints.min_abstraction_level < 1 || constraints.min_abstraction_level > 10)
            return false;
        if (constraints.min_abstraction_level > constraints.max_abstraction_level)
            return false;
        if (constraints.ambiguity_tolerance < 0 || constraints.ambiguity_tolerance > 1)
            return false;
        if (constraints.require_evidence_threshold < 0 || constraints.require_evidence_threshold > 1)
            return false;
        if (constraints.validation_rigor < 0 || constraints.validation_rigor > 1)
            return false;
        if (constraints.compression_ratio < 0.1 || constraints.compression_ratio > 1)
            return false;
        if (constraints.preferred_complexity < 0 || constraints.preferred_complexity > 1)
            return false;
        // Validate operational constraints
        if (constraints.max_execution_time <= 0)
            return false;
        if (constraints.max_memory_usage <= 0)
            return false;
        if (constraints.concurrency_limit <= 0)
            return false;
        // For local inference personas, external calls must be prohibited
        if (persona.local_inference_only && !constraints.prohibit_external_calls)
            return false;
        return true;
    }
    /**
     * Create a custom persona with specified constraints
     */
    createCustomPersona(id, name, description, constraints, local_inference_only = true) {
        const persona = {
            id,
            name,
            description,
            constraints,
            local_inference_only,
            created_at: new Date().toISOString(),
            version: '1.0.0'
        };
        if (this.validatePersonaConstraints(persona)) {
            this.registerPersona(persona);
            return persona;
        }
        else {
            throw new Error('Invalid persona constraints');
        }
    }
    /**
     * Get local inference constraints for active persona
     */
    getLocalInferenceConstraints() {
        const active_persona = this.getActivePersona();
        if (!active_persona)
            return [];
        const constraints = [];
        if (active_persona.constraints.prohibit_external_calls) {
            constraints.push({
                constraint_id: 'no_external_calls',
                description: 'No external API calls or network requests allowed',
                check_function: (context) => !context.external_call_attempted,
                enforcement_level: ConstraintEnforcement.HARD,
                error_message: 'External API calls are prohibited by persona constraints'
            });
        }
        if (active_persona.constraints.require_traceability) {
            constraints.push({
                constraint_id: 'require_traceability',
                description: 'All operations must be fully traceable',
                check_function: (context) => context.trace_complete !== false,
                enforcement_level: ConstraintEnforcement.HARD,
                error_message: 'Operation traceability is required by persona constraints'
            });
        }
        if (active_persona.local_inference_only) {
            constraints.push({
                constraint_id: 'local_inference_only',
                description: 'All inference must occur locally without external dependencies',
                check_function: (context) => !context.uses_external_resources,
                enforcement_level: ConstraintEnforcement.HARD,
                error_message: 'Local inference only - no external resources allowed'
            });
        }
        // Memory usage constraint
        constraints.push({
            constraint_id: 'memory_limit',
            description: `Memory usage must not exceed ${active_persona.constraints.max_memory_usage} bytes`,
            check_function: (context) => (context.memory_usage || 0) <= active_persona.constraints.max_memory_usage,
            enforcement_level: ConstraintEnforcement.SOFT,
            error_message: `Memory usage exceeds persona limit of ${active_persona.constraints.max_memory_usage} bytes`
        });
        // Execution time constraint
        constraints.push({
            constraint_id: 'execution_time_limit',
            description: `Execution time must not exceed ${active_persona.constraints.max_execution_time}ms`,
            check_function: (context) => (context.execution_time || 0) <= active_persona.constraints.max_execution_time,
            enforcement_level: ConstraintEnforcement.SOFT,
            error_message: `Execution time exceeds persona limit of ${active_persona.constraints.max_execution_time}ms`
        });
        return constraints;
    }
    /**
     * Check if an operation is allowed under current persona constraints
     */
    isOperationAllowed(operation, context = {}) {
        const active_persona = this.getActivePersona();
        if (!active_persona)
            return true; // No active persona = no restrictions
        const constraints = this.getLocalInferenceConstraints();
        for (const constraint of constraints) {
            if (constraint.enforcement_level === ConstraintEnforcement.HARD) {
                if (!constraint.check_function(context)) {
                    console.warn(`Operation "${operation}" violates ${constraint.constraint_id}: ${constraint.error_message}`);
                    return false;
                }
            }
        }
        return true;
    }
    /**
     * Validate that a context complies with persona constraints
     */
    validateContext(context) {
        const active_persona = this.getActivePersona();
        if (!active_persona)
            return { valid: true, violations: [] };
        const violations = [];
        const constraints = this.getLocalInferenceConstraints();
        for (const constraint of constraints) {
            if (!constraint.check_function(context)) {
                violations.push(`${constraint.constraint_id}: ${constraint.error_message}`);
            }
        }
        return {
            valid: violations.length === 0,
            violations
        };
    }
}
/**
 * Utility functions for persona management
 */
export class PersonaUtils {
    /**
     * Merge multiple personas (for advanced use cases)
     */
    static mergePersonas(personas, strategy = 'strictest') {
        if (personas.length === 0)
            throw new Error('Cannot merge empty persona list');
        if (personas.length === 1)
            return personas[0];
        const base_persona = personas[0];
        const merged_constraints = { ...base_persona.constraints };
        for (let i = 1; i < personas.length; i++) {
            const persona = personas[i];
            if (strategy === 'strictest') {
                // Take the most restrictive values
                merged_constraints.max_abstraction_level = Math.min(merged_constraints.max_abstraction_level, persona.constraints.max_abstraction_level);
                merged_constraints.ambiguity_tolerance = Math.min(merged_constraints.ambiguity_tolerance, persona.constraints.ambiguity_tolerance);
                merged_constraints.require_evidence_threshold = Math.max(merged_constraints.require_evidence_threshold, persona.constraints.require_evidence_threshold);
                merged_constraints.validation_rigor = Math.max(merged_constraints.validation_rigor, persona.constraints.validation_rigor);
                merged_constraints.max_execution_time = Math.min(merged_constraints.max_execution_time, persona.constraints.max_execution_time);
                merged_constraints.max_memory_usage = Math.min(merged_constraints.max_memory_usage, persona.constraints.max_memory_usage);
                merged_constraints.concurrency_limit = Math.min(merged_constraints.concurrency_limit, persona.constraints.concurrency_limit);
            }
            else {
                // Take the most permissive values
                merged_constraints.max_abstraction_level = Math.max(merged_constraints.max_abstraction_level, persona.constraints.max_abstraction_level);
                merged_constraints.ambiguity_tolerance = Math.max(merged_constraints.ambiguity_tolerance, persona.constraints.ambiguity_tolerance);
                merged_constraints.require_evidence_threshold = Math.min(merged_constraints.require_evidence_threshold, persona.constraints.require_evidence_threshold);
                merged_constraints.max_execution_time = Math.max(merged_constraints.max_execution_time, persona.constraints.max_execution_time);
                merged_constraints.max_memory_usage = Math.max(merged_constraints.max_memory_usage, persona.constraints.max_memory_usage);
                merged_constraints.concurrency_limit = Math.max(merged_constraints.concurrency_limit, persona.constraints.concurrency_limit);
            }
            // For boolean constraints, use AND for strictest, OR for permissive
            merged_constraints.require_traceability = strategy === 'strictest'
                ? merged_constraints.require_traceability && persona.constraints.require_traceability
                : merged_constraints.require_traceability || persona.constraints.require_traceability;
            merged_constraints.prohibit_external_calls = strategy === 'strictest'
                ? merged_constraints.prohibit_external_calls || persona.constraints.prohibit_external_calls
                : merged_constraints.prohibit_external_calls && persona.constraints.prohibit_external_calls;
            // Merge arrays
            merged_constraints.prohibited_topics = [
                ...new Set([...merged_constraints.prohibited_topics, ...persona.constraints.prohibited_topics])
            ];
            merged_constraints.required_safety_checks = [
                ...new Set([...merged_constraints.required_safety_checks, ...persona.constraints.required_safety_checks])
            ];
        }
        return {
            id: `merged_${strategy}_${Date.now()}`,
            name: `Merged Persona (${strategy})`,
            description: `Merged persona using ${strategy} strategy`,
            constraints: merged_constraints,
            local_inference_only: personas.every(p => p.local_inference_only),
            created_at: new Date().toISOString(),
            version: '1.0.0'
        };
    }
    /**
     * Create a temporary persona override for specific operations
     */
    static createOperationSpecificPersona(base_persona, operation_constraints) {
        return {
            ...base_persona,
            id: `${base_persona.id}_operation_${Date.now()}`,
            name: `${base_persona.name} (Operation Override)`,
            description: `${base_persona.description} - Operation-specific constraints applied`,
            constraints: { ...base_persona.constraints, ...operation_constraints },
            created_at: new Date().toISOString(),
            version: `1.0.0-operation`
        };
    }
}
//# sourceMappingURL=index.js.map