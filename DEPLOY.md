# Guia de Implantação e Deploy — Conecta Sabor
## 1. Arquitetura e Stack
- **Frontend:** React 19.3.1 + Vite 8.3.4 + React Router 7.18.4 + Bootstrap 5.3.8
- **Backend / BaaS:** Firebase Authentication + Cloud Firestore
- **Serviços Externos:** ViaCEP `https://viacep.com.br` (sem chave) + Google Maps por link externo
## 2. Pré-requisitos
- **Node.js 20 ou superior** (Vite 8 exige Node 20.19+ / 22 — Node 18 NÃO funciona)
- npm, Git, conta no Firebase Console com Authentication (E-mail/Senha + Google) e Firestore ativados
## 3. Instalação e Configuração Local
```bash
git clone https://github.com/Suyane26/Conecta-Sabor.git
cd Conecta-Sabor
npm install
```
Crie `.env` na raiz com as 7 variáveis (veja README): `VITE_API_KEY`, `VITE_AUTH_DOMAIN`, `VITE_PROJECT_ID`, `VITE_STORAGE_BUCKET`, `VITE_MESSAGING_SENDER_ID`, `VITE_APP_ID`, `VITE_MEASUREMENT_ID`. Nunca commite `.env`.
```bash
npm run dev
```
Abra `http://localhost:5173`.
## 4. Regras do Firestore (OBRIGATÓRIO antes de testar)
1. Firebase Console → Firestore Database → aba **Regras**.
2. Apague tudo e cole o conteúdo de `firestore.rules` da raiz do projeto.
3. Clique em **Publicar**.
Sem isso o app vai dar `permission-denied`: as regras antigas genéricas foram removidas. Para testar, use o **Rules Playground**: simule `get` em `pedidos/qualquer-id` sem login (deve permitir), `list` em `pedidos` sem login (deve negar) e `update` em `pedidos` como cliente (deve negar).
## 5. Teste em dispositivos móveis
Na mesma rede Wi-Fi: `npm run dev -- --host` e abra o IP mostrado no celular. Teste: abrir `/r/ID` sem login, montar carrinho, finalizar, acompanhar pelo botão, cozinha avançar, entregador aceitar/finalizar, relatório mostrar tempo médio.
## 6. Build e Deploy (Firebase Hosting)
```bash
npm run build
npm run preview
```
Hosting (opcional, gratuito): `npm i -g firebase-tools`, `firebase login`, `firebase init hosting` (public = `dist`), `firebase deploy --only hosting`.
## 7. Checklist antes da apresentação
- [ ] Regras publicadas a partir de `firestore.rules`
- [ ] Cadastro de restaurante novo + CNPJ duplicado bloqueado
- [ ] Cadastro de equipe por convite (funcionário/cozinha/entregador) funciona
- [ ] Cliente sem login consegue pedir e acompanhar
- [ ] Cliente logado não consegue listar pedidos de outro restaurante
- [ ] Entregador só vê entregas do seu restaurante
- [ ] NFC-e só aparece para pedido finalizado
- [ ] Relatório mostra tempo médio (precisa de pelo menos 1 entrega finalizada)
- [ ] Tema claro/escuro persiste após recarregar
## 8. Problemas comuns
- `permission-denied` → regras não publicadas ou usuário sem `usuarios/{uid}` com `perfil` + `restauranteId`.
- `VITE_... is undefined` → `.env` faltando `VITE_MEASUREMENT_ID` ou servidor não reiniciado após criar `.env`.
- Tempo médio "Sem dados" → nenhuma entrega `finalizado` ainda, ou pedido antigo criado antes do campo `finalizadoEm`.
