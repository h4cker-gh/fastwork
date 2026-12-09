# Manual de Recuperação em Caso de Falha
## Para Apresentação de TCC - Fastwork

---

## CENÁRIO 1: Servidor não inicia

### Sintoma
```
npm run dev
> fastwork@0.0.0 dev
> tsx watch apps/api/src/server.ts

[ERROR] Invalid environment variables: [object Object]
```

### Solução
1. Verifique o arquivo `.env` em `apps/api/.env`:
   ```bash
   cd /home/h4ckergh/desktop/projects/school/thunder-job/fastwork/apps/api
   cat .env
   ```

2. Certifique-se de que `JWT_SECRET` está definido e tem pelo menos 32 caracteres:
   ```
   JWT_SECRET="sua-chave-secreta-aqui-com-mais-de-32-caracteres"
   ```

3. Se necessário, gere uma nova chave:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

---

## CENÁRIO 2: Backend inicia, mas crasha

### Sintoma
```
Backend rodou por alguns segundos e parou
Erro: "Cannot find module..."
```

### Solução
1. Instale as dependências:
   ```bash
   cd /home/h4ckergh/desktop/projects/school/thunder-job/fastwork
   npm install
   cd apps/api
   npm install
   ```

2. Limpe e reconstrua:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

---

## CENÁRIO 3: Banco de dados não conecta

### Sintoma
```
Error: Prisma Client not found
PANIC: Cannot open database
```

### Solução
1. gere e aplique as migrations:
   ```bash
   cd /home/h4ckergh/desktop/projects/school/thunder-job/fastwork/apps/api
   npx prisma generate
   npx prisma migrate deploy
   ```

2. Se ainda falhar, crie o banco manualmente:
   ```bash
   touch prisma/dev.db
   npx prisma migrate reset
   ```

---

## CENÁRIO 4: Frontend não conecta ao backend

### Sintoma
```
Erro no console: "Failed to fetch /api/health"
CORS policy blocked request
```

### Solução
1. Verifique se o backend está rodando:
   ```bash
   curl http://localhost:3333/api/health
   # Deve retornar: {"ok":true}
   ```

2. Se o backend rodar em outra porta/máquina, atualize:
   ```bash
   # No arquivo apps/api/.env
   APP_URL="http://IP_DA_MAQUINA:5174"
   
   # No arquivo apps/web/vite.config.ts
   # Atualize allowedHosts e connect-src na CSP
   ```

3. Reinicie o frontend:
   ```bash
   cd apps/web
   npm run dev
   ```

---

## CENÁRIO 5: Endpoint PIX não exibe CPF

### Sintoma
```
A página da carteira mostra: "Chave PIX: 000.000.000-00"
Mesmo após registrar com CPF válido
```

### Solução
1. Verifique se o CPF foi salvo no registro:
   - Acesse o banco de dados:
     ```bash
     cd apps/api
     npx prisma studio
     ```
   - Verifique se o campo `cpf` tem valor no usuário

2. Se o CPF estiver vazio, verifique a validação no frontend:
   - O campo `cpf` no formulário deve ter o padrão `###.###.###-##`
   - A validação deve permitir o envio do CPF formatado

3. Teste manualmente:
   ```bash
   curl -X POST http://localhost:3333/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Teste","email":"teste@exemplo.com","cpf":"529.982.247-25","phone":"11999999999","password":"12345678","passwordConfirmation":"12345678"}' \
     -c ./tmp/cookies.txt
   ```

---

## CENÁRIO 6: Erro de validação de CPF "Informe um CPF válido"

### Sintoma
```
Ao tentar registrar, o sistema rejeita CPFs válidos
Mensagem: "Informe um CPF válido."
```

### Solução
1. Verifique a lógica de validação em `packages/shared/src/documents.ts`:
   ```typescript
   export function isValidCpf(value: string): boolean {
     const digits = digitsOnly(value);  // Remove pontos e traços
   
     if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
       return false;
     }
     // ... resto da validação
   }
   ```

2. Teste manualmente:
   ```bash
   cd scripts
   node test-cpf.js
   ```

3. Se o problema persistir, adicione logs temporários:
   ```typescript
   console.log('CPF original:', value);
   console.log('Dígitos extraídos:', digitsOnly(value));
   ```

---

## CENÁRIO 7: Servidor "hang" ou não responde

### Sintoma
```
Requisições ficam pendentes
Nenhum erro no console
```

### Solução
1. Verifique processos bloqueados:
   ```bash
   ps aux | grep node
   # Mata todos os processos node
   pkill -f "node"
   ```

2. Reinicie tudo:
   ```bash
   # Terminal 1: Backend
   cd apps/api && npm run dev
   
   # Terminal 2: Frontend
   cd apps/web && npm run dev
   ```

3. Se continuar, aumente os timeouts:
   ```bash
   # No arquivo apps/api/src/app.ts
   app.use(express.timeout(60000)); // 60 segundos
   ```

---

## Checklist de Preparação para Apresentação

Antes da apresentação, execute:

- [ ] Backend inicia sem erros: `cd apps/api && npm run dev`
- [ ] Frontend inicia sem erros: `cd apps/web && npm run dev`
- [ ] Endpoint `/api/health` responde: `curl http://localhost:3333/api/health`
- [ ] Página de registro carrega: `http://localhost:5174/Registrar`
- [ ] Registro com CPF válido funciona
- [ ] Login com credenciais válidas funciona
- [ ] Página da carteira exibe CPF como chave PIX: `http://localhost:5174/carteira`
- [ ] Botão de cópia da chave PIX funciona
- [ ] Transações são exibidas corretamente

---

## Contato em Caso de Emergência

Se tudo falhar:

1. Execute o script de validação:
   ```bash
   ./scripts/validate-setup.sh
   ```

2. Execute o script de demonstração:
   ```bash
   ./scripts/demo-flow.sh
   ```

3. Se ainda falhar, execute o script de teste de CPF:
   ```bash
   node scripts/test-cpf.js
   ```

4. Se nada resolver, restaure o banco de dados:
   ```bash
   cd apps/api
   rm prisma/dev.db
   npx prisma migrate deploy
   npx prisma generate
   npm run dev
   ```

---

## Notas Importantes

1. **O backend requer Node.js 18+**
2. **O banco de dados é SQLite (arquivo local)**
3. **O JWT_SECRET deve ter pelo menos 32 caracteres**
4. **A apresentação deve usar dados de teste, não dados reais**
5. **Caso o servidor caia, basta reiniciar: `npm run dev`**
