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

# Iniciar apresentação em segundo plano
echo "🎬 Iniciando apresentação..."
cd /tmp && python3 -m http.server 5555 > /tmp/presentation_server.log 2>&1 &
sleep 1

# Abrir navegador com apresentação
echo "🌐 Abrindo apresentação no navegador..."
xdg-open "http://localhost:5555/presentacao.html" 2>/dev/null || echo "Abra http://localhost:5555/presentacao.html manualmente"

# Iniciar o sistema
npm run dev
