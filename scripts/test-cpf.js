#!/usr/bin/env node
/**
 * Teste Rápido de Validação de CPF
 * 
 * Este script valida que a lógica de CPF está funcionando corretamente
 * para garantir que a chave PIX seja exibida corretamente.
 */

const { isValidCpf, formatCpf, digitsOnly } = require('./packages/shared/src/documents.ts');

console.log('=== TESTE DE VALIDAÇÃO DE CPF ===\n');

// Testes de validação
const testCases = [
  { cpf: '529.982.247-25', valid: true, desc: 'CPF válido com formatação' },
  { cpf: '11111111111', valid: false, desc: 'CPF inválido (dígitos repetidos)' },
  { cpf: '00000000000', valid: false, desc: 'CPF inválido (todos zeros)' },
  { cpf: '12345678909', valid: true, desc: 'CPF válido (padrão)' },
  { cpf: '98765432100', valid: true, desc: 'CPF válido (outro padrão)' },
  { cpf: '123.456.789-00', valid: false, desc: 'CPF inválido (formatação errada)' },
];

let passed = 0;
let failed = 0;

testCases.forEach(({ cpf, valid, desc }) => {
  const result = isValidCpf(cpf);
  const formatted = formatCpf(cpf);
  const digits = digitsOnly(cpf);
  
  if (result === valid) {
    console.log(`✓ ${desc}`);
    console.log(`  Original: ${cpf} | Dígitos: ${digits} | Formatado: ${formatted}`);
    passed++;
  } else {
    console.log(`✗ ${desc}`);
    console.log(`  Original: ${cpf} | Esperado: ${valid} | Obtido: ${result}`);
    failed++;
  }
});

console.log('\n=== RESULTADO ===');
console.log(`Total: ${passed + failed}`);
console.log(`Passaram: ${passed}`);
console.log(`Falharam: ${failed}`);

if (failed > 0) {
  console.log('\n⚠️  ALGUNS TESTES FALHARAM - Verifique a lógica de CPF');
  process.exit(1);
} else {
  console.log('\n✓ TODOS OS TESTES PASSARAM');
  console.log('A validação de CPF está funcionando corretamente.');
  console.log('A chave PIX (CPF) será exibida e formatada adequadamente.');
}
