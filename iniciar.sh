#!/bin/bash

# Script para iniciar o FastWork completo
# Uso: ./iniciar.sh

echo "========================================"
echo "  FastWork - Iniciando o Sistema"
echo "========================================"
echo ""

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Erro: Node.js não encontrado. Instale o Node.js 22 ou superior."
    exit 1
fi

# Verificar se o npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ Erro: npm não encontrado. Instale o npm 10 ou superior."
    exit 1
fi

echo "✅ Node.js encontrado: $(node --version)"
echo "✅ npm encontrado: $(npm --version)"
echo ""
# Dica (Termux/celular): use o IP da máquina na rede (ex.: http://192.168.x.x:5174)
# O projeto usa ./tmp (não /tmp).


# Verificar se o package.json existe
if [ ! -f "package.json" ]; then
    echo "❌ Erro: package.json não encontrado. Certifique-se de estar no diretório do projeto."
    exit 1
fi

# Perguntar se quer rodar o banco simulado
echo "O que você deseja iniciar?"
echo ""
echo "1) Backend API + Website + Banco Simulado (TUDO - Recomendado)"
echo "2) Apenas Backend API"
echo "3) Apenas Website"
echo "4) Apenas Banco Simulado"
echo ""
read -p "Escolha uma opção (1-4): " opcao

mkdir -p ./tmp

echo ""
echo "========================================"
echo "  Iniciando os serviços..."
echo "========================================" 
echo ""
echo "Para parar, pressione: Ctrl + C"
echo ""

case $opcao in
    1)
        echo "🚀 Iniciando Backend API (porta 3333)"
        echo "🚀 Iniciando Website (porta 5174)"
        echo "🚀 Iniciando Banco Simulado (porta 4000)"
        echo "🚀 Iniciando Apresentação (porta 5555)"
        echo ""
        echo "🖥️  Acesse:"
        echo "   - Website: http://localhost:5174"
        echo "   - Backend: http://localhost:3333"
        echo "   - Banco:   http://localhost:4000"
        echo "   - Apresentação: http://localhost:5555/presentacao.html"
        echo ""
        npm run dev
        ;;
    2)
        echo "🚀 Iniciando Backend API (porta 3333)"
        echo ""
        npm run dev:api
        ;;
    3)
        echo "🚀 Iniciando Website (porta 5173)"
        echo ""
        npm run dev:web
        ;;
    4)
        echo "🚀 Iniciando Banco Simulado (porta 4000)"
        echo ""
        npm run dev:banco
        ;;
    *)
        echo "❌ Opção inválida. Use 1, 2, 3 ou 4."
        exit 1
        ;;
esac
