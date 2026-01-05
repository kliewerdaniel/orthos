import { Persona, PersonaConstraints, PersonaRegistry, LocalInferenceConstraint } from '../types/index.js';
/**
 * Predefined persona templates that embody different constraint patterns
 */
export declare class PersonaTemplates {
    /**
     * Conservative Analyst: High rigor, low risk tolerance, maximum local inference
     */
    static createConservativeAnalyst(): Persona;
    /**
     * Creative Assistant: Balanced approach with some flexibility
     */
    static createCreativeAssistant(): Persona;
    /**
     * Minimalist Processor: Maximum efficiency, minimal resource usage
     */
    static createMinimalistProcessor(): Persona;
    /**
     * Educational Guide: Structured learning with safety constraints
     */
    static createEducationalGuide(): Persona;
}
/**
 * Persona registry implementation
 */
export declare class OrthosPersonaRegistry implements PersonaRegistry {
    personas: Map<string, Persona>;
    private active_persona_id?;
    constructor();
    registerPersona(persona: Persona): void;
    getPersona(id: string): Persona | undefined;
    setActivePersona(id: string): void;
    getActivePersona(): Persona | undefined;
    listPersonas(): Persona[];
    validatePersonaConstraints(persona: Persona): boolean;
    /**
     * Create a custom persona with specified constraints
     */
    createCustomPersona(id: string, name: string, description: string, constraints: PersonaConstraints, local_inference_only?: boolean): Persona;
    /**
     * Get local inference constraints for active persona
     */
    getLocalInferenceConstraints(): LocalInferenceConstraint[];
    /**
     * Check if an operation is allowed under current persona constraints
     */
    isOperationAllowed(operation: string, context?: Record<string, any>): boolean;
    /**
     * Validate that a context complies with persona constraints
     */
    validateContext(context: Record<string, any>): {
        valid: boolean;
        violations: string[];
    };
}
/**
 * Utility functions for persona management
 */
export declare class PersonaUtils {
    /**
     * Merge multiple personas (for advanced use cases)
     */
    static mergePersonas(personas: Persona[], strategy?: 'strictest' | 'most_permissive'): Persona;
    /**
     * Create a temporary persona override for specific operations
     */
    static createOperationSpecificPersona(base_persona: Persona, operation_constraints: Partial<PersonaConstraints>): Persona;
}
