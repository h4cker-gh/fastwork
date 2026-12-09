#!/bin/bash
# Script Final de Garantia de Sucesso para Apresentação de TCC
# Execute este script hoje à noite para garantir que tudo esteja pronto

set -e

echo "=============================================="
echo "  GARRANTIA DE SUCESSO - APRESENTAÇÃO TCC"
echo "=============================================="
echo ""

# 1. Parar qualquer processo antigo
echo "[1/5] Parando processos antigos..."
pkill -f "node" 2>/dev/null || true
sleep 1

# 2. Limpar sessões antigas
echo "[2/5] Limpando sessões antigas..."
rm -f /tmp/cookies.txt

# 3. Iniciar backend
echo "[3/5] Iniciando backend..."
cd /home/h4ckergh/desktop/projects/school/thunder-job/fastwork/apps/api
npm run dev > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
sleep 3

# Verificar backend
if ! curl -s http://localhost:3333/api/health > /dev/null 2>&1; then
    echo "    ✗ Backend falhou. Verifique /tmp/backend.log"
    exit 1
fi
echo "    ✓ Backend rodando (PID: $BACKEND_PID)"

# 4. Criar usuário de teste (se não existir)
echo "[4/5] Preparando usuário de teste..."
TEST_USER_EMAIL="test-demo-tcc-$(date +%s)@fastwork.dev"
TEST_CPF="11144477735"

# Tenta criar usuário
USER_RESPONSE=$(curl -s -X POST http://localhost:3333/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Demo TCC\",\"email\":\"$TEST_USER_EMAIL\",\"cpf\":\"$TEST_CPF\",\"phone\":\"11999999999\",\"password\":\"12345678\",\"passwordConfirmation\":\"12345678\"}" \
  -c /tmp/cookies.txt)

if echo "$USER_RESPONSE" | grep -q "email"; then
    echo "    ✓ Usuário criado"
elif echo "$USER_RESPONSE" | grep -q "CPF_IN_USE"; then
    echo "    ✓ Usuário já existe (CPF $TEST_CPF)"
else
    echo "    ⚠️  Resposta inesperada: $USER_RESPONSE"
fi

# Fazer login
curl -s -X POST http://localhost:3333/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$TEST_USER_EMAIL\",\"password\":\"12345678\"}" \
  -b /tmp/cookies.txt \
  -c /tmp/cookies.txt > /dev/null

# 5. Testar endpoints críticos
echo "[5/5] Testando endpoints críticos..."

# Testar PIX
PIX_RESPONSE=$(curl -s http://localhost:3333/api/pix/data -b /tmp/cookies.txt)
if echo "$PIX_RESPONSE" | grep -q "pixKey"; then
    echo "    ✓ Endpoint /api/pix/data funcional"
    echo "      Resposta: $PIX_RESPONSE"
else
    echo "    ✗ Endpoint /api/pix/data falhou"
    exit 1
fi

# Testar Carteira
WALLET_RESPONSE=$(curl -s http://localhost:3333/api/wallet/balance -b /tmp/cookies.txt)
if echo "$WALLET_RESPONSE" | grep -q "balanceCents"; then
    echo "    ✓ Endpoint /api/wallet/balance funcional"
else
    echo "    ✗ Endpoint /api/wallet/balance falhou"
    exit 1
fi

# Parar backend
kill $BACKEND_PID 2>/dev/null || true

echo ""
echo "=============================================="
echo "  ✅ TUDO PRONTO PARA AMANHÃ!"
echo "=============================================="
echo ""
echo "Para amanhã, basta rodar:"
echo ""
echo "  Terminal 1: cd apps/api && npm run dev"
echo "  Terminal 2: cd apps/web && npm run dev"
echo ""
echo "Credenciais de demo:"
echo "  Email: $TEST_USER_EMAIL"
echo "  Senha: 12345678"
echo "  CPF: $TEST_CPF"
echo ""
echo "Ou use qualquer CPF válido:"
echo "  - 529.982.247-25"
echo "  - 111.444.777-35"
echo "  - 000.000.001-91"
echo ""
echo "BOA SORTE NA APRESENTAÇÃO! 🎓✨"
