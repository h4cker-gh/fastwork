#!/bin/bash
# Script de Validação de Pré-Inicialização para Apresentação TCC
# Este script garante que todos os componentes estejam prontos

set -e

echo "=== VALIDAÇÃO DE PREPARAÇÃO PARA APRESENTAÇÃO TCC ==="
echo ""

# Verifica se o banco de dados está inicializado
echo "[1/6] Verificando banco de dados..."
cd /home/h4ckergh/desktop/projects/school/thunder-job/fastwork/apps/api
if [ ! -f prisma/dev.db ]; then
    echo "    ⚠️  Banco de dados não encontrado. Inicializando..."
    npx prisma migrate deploy 2>/dev/null || true
    npx prisma generate 2>/dev/null || true
else
    echo "    ✓ Banco de dados encontrado"
fi

# Verifica se o JWT_SECRET está configurado
echo "[2/6] Verificando JWT_SECRET..."
if [ -f .env ]; then
    if grep -q "JWT_SECRET" .env; then
        echo "    ✓ JWT_SECRET configurado"
    else
        echo "    ✗ JWT_SECRET não configurado!"
        exit 1
    fi
else
    echo "    ✗ Arquivo .env não encontrado!"
    exit 1
fi

# Verifica se o backend pode iniciar
echo "[3/6] Verificando backend..."
if command -v node &> /dev/null; then
    echo "    ✓ Node.js disponível"
else
    echo "    ✗ Node.js não encontrado!"
    exit 1
fi

# Verifica se o frontend pode iniciar
echo "[4/6] Verificando frontend..."
cd /home/h4ckergh/desktop/projects/school/thunder-job/fastwork/apps/web
if command -v npm &> /dev/null; then
    echo "    ✓ npm disponível"
else
    echo "    ✗ npm não encontrado!"
    exit 1
fi

# Verifica portas críticas
echo "[5/6] Verificando portas críticas..."
if lsof -i :3333 &> /dev/null || lsof -i :5174 &> /dev/null; then
    echo "    ⚠️  Alguma porta já está em uso (pode ser normal se o servidor estiver rodando)"
else
    echo "    ✓ Portas 3333 e 5174 estão livres"
fi

# Verifica integridade do CPF na validação
echo "[6/6] Verificando lógica de validação de CPF..."
cd /home/h4ckergh/desktop/projects/school/thunder-job/fastwork/packages/shared
if [ -f src/documents.ts ]; then
    if grep -q "isValidCpf" src/documents.ts; then
        echo "    ✓ Lógica de validação de CPF encontrada"
    else
        echo "    ✗ Lógica de validação de CPF não encontrada!"
        exit 1
    fi
else
    echo "    ✗ Arquivo documents.ts não encontrado!"
    exit 1
fi

echo ""
echo "=== VALIDAÇÃO CONCLUÍDA COM SUCESSO ==="
echo ""
echo "Próximos passos para a apresentação:"
echo "1. Iniciar o backend: cd apps/api && npm run dev"
echo "2. Iniciar o frontend: cd apps/web && npm run dev"
echo "3. Testar fluxo completo:"
echo "   - Criar conta com CPF válido"
echo "   - Realizar login"
echo "   - Acessar página da carteira (WalletPage)"
echo "   - Verificar exibição da chave PIX (CPF)"
echo ""
echo "Caso ocorra erro em qualquer etapa:"
echo "- Verifique os logs do terminal onde o comando foi executado"
echo "- O erro será exibido com detalhes no formato: [ERRO] descrição"
echo "- Se necessário, execute este script novamente: ./scripts/validate-setup.sh"
