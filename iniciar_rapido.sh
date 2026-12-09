#!/bin/bash
# Script de inicialização rápida do FastWork
# Execute com: bash iniciar_rapido.sh

echo "🚀 Iniciando FastWork..."
echo ""

# Parar processos antigos (se houver)
echo "🛑 Parando processos antigos..."
pkill -f "vite" 2>/dev/null
pkill -f "tsx" 2>/dev/null
pkill -f "node" 2>/dev/null
pkill -f "http.server" 2>/dev/null
sleep 1

# Iniciar tudo
echo "✅ Iniciando Backend API (porta 3333)"
echo "✅ Iniciando Website (porta 5174)"
echo "✅ Iniciando Banco Simulado (porta 4000)"
echo "✅ Apresentação (porta 5555)"
echo ""
echo "🖥️  Acesse:"
echo "   - Website: http://localhost:5174"
echo "   - Backend: http://localhost:3333"
echo "   - Banco:   http://localhost:4000"
echo "   - Apresentação: http://localhost:5555/presentacao.html"
echo ""
echo "🔑 Credenciais de teste:"
echo "   - Email: ana@fastwork.dev"
echo "   - Senha: fastwork123"
echo ""
echo "🛑 Para parar, pressione: Ctrl + C"
echo ""

# Iniciar apresentação em segundo plano (usa pasta tmp do projeto)
echo "🎬 Iniciando apresentação..."
mkdir -p ./tmp
PYTHON_BIN=""
if command -v python3 >/dev/null 2>&1; then PYTHON_BIN=python3; elif command -v python >/dev/null 2>&1; then PYTHON_BIN=python; fi
if [ -n "$PYTHON_BIN" ]; then
  (cd ./tmp && "$PYTHON_BIN" -m http.server 5555 > ./presentation_server.log 2>&1 &)
  sleep 1
else
  echo "⚠️ Python não encontrado, pulando apresentação."
fi

# Abrir navegador com apresentação (quando disponível)
echo "🌐 Abrindo apresentação no navegador..."
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "http://localhost:5555/presentacao.html" 2>/dev/null || true
elif command -v termux-open-url >/dev/null 2>&1; then
  termux-open-url "http://localhost:5555/presentacao.html" 2>/dev/null || true
else
  echo "Abra http://localhost:5555/presentacao.html manualmente"
fi

# Iniciar o sistema
npm run dev
