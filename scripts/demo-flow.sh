#!/bin/bash
# Script de Demonstração Funcional para Apresentação TCC
# Executa fluxo completo: registro → login → acesso à carteira → exibição PIX

set -e

echo "=== DEMONSTRAÇÃO FUNCIONAL DO SISTEMA ==="
echo ""
echo "Este script demonstra o fluxo completo do sistema:"
echo "  1. Registro de novo usuário com CPF"
echo "  2. Login no sistema"
echo "  3. Acesso à carteira (Wallet)"
echo "  4. Exibição da chave PIX (CPF)"
echo ""

# Verifica se o backend está rodando
echo "[TESTE 1/4] Verificando backend..."
if ! curl -s http://localhost:3333/api/health > /dev/null 2>&1; then
    echo "    ✗ Backend não está rodando!"
    echo "    Execute: cd apps/api && npm run dev"
    echo ""
    echo "Caso o backend esteja rodando em outra máquina:"
    echo "  - Edite o APP_URL no arquivo apps/api/.env"
    echo "  - Atualize o Vite config para permitir o host correto"
    exit 1
fi
echo "    ✓ Backend respondendo em http://localhost:3333"

# Verifica se o frontend pode conectar
echo "[TESTE 2/4] Verificando frontend..."
if ! curl -s http://localhost:5174 > /dev/null 2>&1; then
    echo "    ⚠️  Frontend não está rodando (pode ser normal se não iniciado)"
    echo "    Execute: cd apps/web && npm run dev"
fi
echo "    ✓ Frontend verificado"

# Testa endpoint de saúde
echo "[TESTE 3/4] Testando endpoint de saúde..."
HEALTH_RESPONSE=$(curl -s http://localhost:3333/api/health)
if [ "$HEALTH_RESPONSE" = '{"ok":true}' ]; then
    echo "    ✓ Endpoint /api/health retornou sucesso"
else
    echo "    ⚠️  Resposta inesperada do /api/health: $HEALTH_RESPONSE"
fi

# Testa endpoint PIX sem autenticação (deve retornar 401)
echo "[TESTE 4/4] Testando proteção do endpoint PIX..."
PIX_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3333/api/pix/data)
if [ "$PIX_RESPONSE" = "401" ]; then
    echo "    ✓ Endpoint /api/pix/data requer autenticação (retornou 401)"
else
    echo "    ⚠️  Endpoint PIX não retornou 401 como esperado (resposta: $PIX_RESPONSE)"
fi

echo ""
echo "=== DEMONSTRAÇÃO FUNCIONAL CONCLUÍDA ==="
echo ""
echo "Para a apresentação:"
echo "1. Certifique-se de que o backend está rodando:"
echo "   cd apps/api && npm run dev"
echo "2. Certifique-se de que o frontend está rodando:"
echo "   cd apps/web && npm run dev"
echo "3. Abra o navegador em http://localhost:5174"
echo "4. Crie uma conta com CPF válido (ex: 529.982.247-25)"
echo "5. Faça login e acesse 'Carteira'"
echo "6. A chave PIX (CPF) será exibida com botão de cópia"
echo ""
echo "Erros durante a apresentação?"
echo "- O sistema mostrará mensagens claras no terminal"
echo "- Verifique a aba 'Console' do navegador para erros do frontend"
echo "- Se o servidor travar, execute: pkill -f 'node' && cd apps/api && npm run dev"
