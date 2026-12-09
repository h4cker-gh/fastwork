# Como Iniciar o FastWork

Este documento explica como rodar o FastWork completo com todas as suas partes.

---

## 🚀 Como Rodar (Resumo)

### Opção 1: Iniciar tudo de uma vez (RECOMENDADO)
```bash
npm run dev
```

Isso iniciará:
- ✅ Backend API (porta 3333)
- ✅ Website (porta 5174)
- ✅ Banco Simulado (porta 4000)
- ✅ Apresentação (porta 5555)

### Opção 2: Iniciar cada parte separadamente
```bash
# Terminal 1 - Backend API
npm run dev:api

# Terminal 2 - Website
npm run dev:web

# Terminal 3 - Banco Simulado
npm run dev:banco
```

---

## 📋 O que é Cada Parte?

| Componente | Porta | Descrição |
|------------|-------|-----------|
| **Backend API** | 3333 | Servidor da API REST (login, projetos, contratos, wallet) |
| **Website** | 5174 | Interface do usuário (página inicial, dashboard) |
| **Banco Simulado** | 4000 | Interface bancária para depósitos e transferências |
| **Apresentação** | 5555 | Slides de demonstração do projeto |

---

## 🔑 Credenciais de Teste

```
Email: ana@fastwork.dev
Senha: fastwork123
Saldo: R$ 5.000,00
```

## 🌐 Para usar no celular (mesma rede Wi-Fi) / Termux

- Este projeto **não depende de `/tmp`**. Os arquivos temporários/logs locais ficam em `./tmp` (pasta do próprio projeto).
- No celular/Termux, acesse pelo **IP do computador na rede** (não `localhost` de outro aparelho), por exemplo:
  - `http://SEU_IP:5174` (site)
  - `http://SEU_IP:3333` (API)
  - `http://SEU_IP:4000` (banco)
- Para descobrir o IP no Linux: `hostname -I`
- No Termux, prefira `bash iniciar_rapido.sh` (mais simples) e mantenha o celular no mesmo Wi-Fi.

---

## 🔧 Configuração Inicial (Primeira Vez)

Se for a primeira vez rodando o projeto:

```bash
# 1. Instalar dependências
npm install

# 2. Gerar migrations do banco de dados
npm run db:generate

# 3. Aplicar migrations
npm run db:migrate

# 4. Preencher dados iniciais (seed)
npm run db:seed
```

---

## 🌐 Acessos após iniciar

- **Website:** http://localhost:5174
- **Backend API:** http://localhost:3333
- **Banco Simulado:** http://localhost:4000

---

## 🧪 Testar se está funcionando

### Backend API
```bash
curl http://localhost:3333/api/health
```

### Banco Simulado
```bash
curl http://localhost:4000
```

### Testar Login
```bash
curl -X POST http://localhost:3333/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@fastwork.dev","password":"fastwork123"}' \
  -c ./tmp/cookies.txt
```

### Testar Depósito no Banco Simulado
```bash
curl -X POST http://localhost:3333/api/simulated-bank/deposit \
  -H "Content-Type: application/json" \
  -d '{"userId":"cmxfc54s60000r9f1lqwifmju","amountCents":100000}' \
  -b ./tmp/cookies.txt -c ./tmp/cookies.txt
```

---

## 🛑 Como Parar

Pressione `Ctrl + C` no terminal onde os processos estão rodando.

---

## 📝 Notas Importantes

- O banco simulado é usado para testar depósitos sem dinheiro real
- O saldo inicial do usuário de teste é R$ 5.000,00
- Todas as transações são simuladas e armazenadas no banco de dados
