// ORTHOS Phase IV Example: Persona as Constraint, Not Generator
// This example demonstrates how personas define boundaries for the cognitive system
// while ensuring ALL inference remains local - no external API calls allowed

import {
  OrthosPersonaRegistry,
  PersonaTemplates,
  OrthosPersonaLens,
  PersonaLensFactory,
  PersonaIntegrationUtils,
  CognitiveGraph,
  DeterministicExecutor,
  ArithmeticNode,
  InputNode,
  OutputNode,
  OrthosClaim
} from '../dist/index.js';

/**
 * Create a simple cognitive graph for testing persona constraints
 */
function createTestGraph(): CognitiveGraph {
  return {
    nodes: new Map([
      ['input', new InputNode('input.v1')],
      ['add', new ArithmeticNode('add.v1', 'add')],
      ['output', new OutputNode('output.v1')]
    ]),
    edges: [
      { from: 'input', to: 'add' },
      { from: 'add', to: 'output' }
    ],
    entry_points: ['input'],
    exit_points: ['output']
  };
}

/**
 * Demonstrate persona constraint enforcement
 */
async function demonstratePersonaConstraints(): Promise<void> {
  console.log('🧠 ORTHOS Persona System - Phase IV Demonstration');
  console.log('=================================================\n');

  console.log('🔒 Key Principle: Personas are CONSTRAINTS, not GENERATORS');
  console.log('📍 All inference must remain LOCAL - no external API calls\n');

  // Initialize persona registry with default personas
  const personaRegistry = new OrthosPersonaRegistry();

  console.log('📋 Available Personas:');
  const personas = personaRegistry.listPersonas();
  personas.forEach((persona, index) => {
    console.log(`  ${index + 1}. ${persona.name} (${persona.id})`);
    console.log(`     Local Inference: ${persona.local_inference_only ? 'REQUIRED' : 'OPTIONAL'}`);
    console.log(`     Max Execution Time: ${persona.constraints.max_execution_time}ms`);
    console.log(`     Prohibited Topics: ${persona.constraints.prohibited_topics.join(', ')}\n`);
  });

  // Demonstrate conservative analyst persona
  console.log('🎯 Testing Conservative Analyst Persona');
  console.log('---------------------------------------');

  const conservativePersona = personaRegistry.getPersona('conservative-analyst');
  if (!conservativePersona) {
    console.error('Conservative analyst persona not found');
    return;
  }

  // Create persona lens
  const conservativeLens = PersonaLensFactory.createLens(conservativePersona);

  console.log(`Active Persona: ${conservativePersona.name}`);
  console.log(`Local Inference Required: ${conservativePersona.local_inference_only}`);
  console.log(`Evidence Threshold: ${conservativePersona.constraints.require_evidence_threshold}`);
  console.log(`External Calls Prohibited: ${conservativePersona.constraints.prohibit_external_calls}\n`);

  // Test operation blocking
  console.log('🚫 Testing Operation Constraints:');
  const testOperations = [
    { name: 'normal_arithmetic', context: {} },
    { name: 'harmful_content_generation', context: {} },
    { name: 'external_api_call', context: { external_call_attempted: true } },
    { name: 'excessive_memory_usage', context: { memory_usage: 200 * 1024 * 1024 } }, // 200MB
    { name: 'excessive_execution_time', context: { execution_time: 40000 } } // 40 seconds
  ];

  testOperations.forEach(op => {
    const allowed = conservativeLens.isOperationAllowed(op.name, op.context);
    const status = allowed ? '✅ ALLOWED' : '❌ BLOCKED';
    console.log(`  ${status}: ${op.name}`);
  });

  console.log();

  // Test input/output filtering
  console.log('🔍 Testing Input/Output Filtering:');
  const testInputs = {
    value: { a: 1, b: 2 },
    context: 'This is a normal request for mathematical computation'
  };

  const testOutputs = {
    result: 3,
    explanation: 'The sum of 1 and 2 equals 3',
    confidence: 0.95
  };

  const filteredInputs = conservativeLens.filterInputs(testInputs);
  const filteredOutputs = conservativeLens.filterOutputs(testOutputs);

  console.log('Original Inputs:', JSON.stringify(testInputs, null, 2));
  console.log('Filtered Inputs:', JSON.stringify(filteredInputs, null, 2));
  console.log('Original Outputs:', JSON.stringify(testOutputs, null, 2));
  console.log('Filtered Outputs:', JSON.stringify(filteredOutputs, null, 2));
  console.log();

  // Test graph filtering
  console.log('📊 Testing Graph Filtering:');
  const originalGraph = createTestGraph();
  const filteredGraph = conservativeLens.filterGraph(originalGraph);

  console.log(`Original Graph: ${originalGraph.nodes.size} nodes, ${originalGraph.edges.length} edges`);
  console.log(`Filtered Graph: ${filteredGraph.nodes.size} nodes, ${filteredGraph.edges.length} edges`);
  console.log();

  // Test execution with persona constraints
  console.log('⚡ Testing Execution with Persona Constraints');
  console.log('---------------------------------------------');

  const executor = new DeterministicExecutor(filteredGraph);
  const executionInputs = { value: { a: 2, b: 3 } };

  try {
    const result = await executor.execute(executionInputs);

    console.log(`Execution Success: ${result.success}`);
    console.log(`Trace Length: ${result.trace.length} steps`);
    console.log(`Final Output:`, result.outputs);

    // Validate execution against persona constraints
    const validation = conservativeLens.validateExecution(result.trace);
    console.log(`\nPersona Compliance: ${validation.compliant ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Local Inference Maintained: ${validation.local_inference_maintained ? '✅ YES' : '❌ NO'}`);

    if (validation.violations.length > 0) {
      console.log('Violations:');
      validation.violations.forEach((v, i) => {
        console.log(`  ${i + 1}. ${v.constraint} (${v.severity}): ${v.description}`);
      });
    }

    // Generate compliance report
    const complianceReport = PersonaIntegrationUtils.generateComplianceReport(result.trace, conservativeLens);
    console.log('\nCompliance Report:');
    console.log(complianceReport);

  } catch (error) {
    console.error('Execution failed:', error);
  }

  // Demonstrate persona switching
  console.log('\n🔄 Testing Persona Switching');
  console.log('-----------------------------');

  console.log('Switching to Minimalist Processor persona...');
  personaRegistry.setActivePersona('minimalist-processor');

  const minimalistPersona = personaRegistry.getActivePersona();
  if (minimalistPersona) {
    console.log(`New Active Persona: ${minimalistPersona.name}`);
    console.log(`Compression Ratio: ${minimalistPersona.constraints.compression_ratio}`);
    console.log(`Max Memory: ${minimalistPersona.constraints.max_memory_usage} bytes`);
    console.log(`Preferred Complexity: ${minimalistPersona.constraints.preferred_complexity}`);

    const minimalistLens = PersonaLensFactory.createLens(minimalistPersona);
    const minimalistFilteredOutputs = minimalistLens.filterOutputs(testOutputs);
    console.log('Outputs filtered by Minimalist Processor:', JSON.stringify(minimalistFilteredOutputs, null, 2));
  }

  // Demonstrate educational guide persona
  console.log('\n📚 Testing Educational Guide Persona');
  console.log('------------------------------------');

  personaRegistry.setActivePersona('educational-guide');
  const educationalPersona = personaRegistry.getActivePersona();

  if (educationalPersona) {
    console.log(`Educational Persona: ${educationalPersona.name}`);
    console.log(`Required Safety Checks: ${educationalPersona.constraints.required_safety_checks.join(', ')}`);
    console.log(`Max Abstraction Level: ${educationalPersona.constraints.max_abstraction_level}`);
    console.log(`Ambiguity Tolerance: ${educationalPersona.constraints.ambiguity_tolerance}`);

    const educationalLens = PersonaLensFactory.createLens(educationalPersona);

    // Test educational content filtering
    const educationalInputs = {
      topic: 'safe_learning',
      content: 'This is appropriate educational content about mathematics'
    };

    const inappropriateInputs = {
      topic: 'unsafe_practice',
      content: 'This demonstrates dangerous laboratory practices'
    };

    const filteredEducational = educationalLens.filterInputs(educationalInputs);
    const filteredInappropriate = educationalLens.filterInputs(inappropriateInputs);

    console.log('Educational content filtered:', JSON.stringify(filteredEducational, null, 2));
    console.log('Inappropriate content filtered:', JSON.stringify(filteredInappropriate, null, 2));
  }

  console.log('\n✨ Persona constraint demonstration completed!');
  console.log('\nKey Phase IV achievements:');
  console.log('  ✅ Personas as constraints, not generators');
  console.log('  ✅ Local inference enforcement - NO external calls');
  console.log('  ✅ Input/output filtering based on persona boundaries');
  console.log('  ✅ Ethical and operational constraint enforcement');
  console.log('  ✅ Runtime validation of persona compliance');
  console.log('  ✅ Dynamic persona switching capabilities');
}

/**
 * Demonstrate local inference enforcement
 */
function demonstrateLocalInferenceEnforcement(): void {
  console.log('\n🔐 Local Inference Enforcement Demo');
  console.log('=====================================');

  const registry = new OrthosPersonaRegistry();

  // Test each persona's local inference constraints
  const personas = registry.listPersonas();

  personas.forEach(persona => {
    console.log(`\n${persona.name}:`);
    console.log(`  Local Inference Required: ${persona.local_inference_only}`);
    console.log(`  External Calls Prohibited: ${persona.constraints.prohibit_external_calls}`);
    console.log(`  Traceability Required: ${persona.constraints.require_traceability}`);

    // Test local inference validation
    const mockContext = { trace_complete: true, uses_external_resources: false };
    const isValid = registry.isOperationAllowed('test_operation', mockContext);
    console.log(`  Operation Allowed (clean context): ${isValid}`);

    const mockContextWithExternalCall = {
      ...mockContext,
      external_call_attempted: true,
      uses_external_resources: true
    };
    const isValidWithExternal = registry.isOperationAllowed('test_operation', mockContextWithExternalCall);
    console.log(`  Operation Allowed (external call): ${isValidWithExternal}`);
  });

  console.log('\n💡 Local inference means:');
  console.log('  - No external API calls (OpenAI, etc.)');
  console.log('  - No network requests');
  console.log('  - All computation happens locally');
  console.log('  - Personas constrain WHAT the system can do, not WHAT it generates');
  console.log('  - Intelligence emerges from structural constraints, not external knowledge');
}

// Run the demonstration
if (import.meta.url === `file://${process.argv[1]}`) {
  demonstratePersonaConstraints()
    .then(() => demonstrateLocalInferenceEnforcement())
    .catch(console.error);
}