# Conecta Sabor
Plataforma web (responsiva, também usada no celular) para gestão de **pedidos, mesas, cozinha, cardápio, entregas, nota fiscal simulada e relatórios** de restaurantes de pequeno porte.
Projeto acadêmico da disciplina **Desenvolvimento Web** — Universidade de Fortaleza (UNIFOR), Centro de Ciências Tecnológicas.
## Sobre o projeto
Pequenos restaurantes costumam controlar pedidos, mesas e entregas por WhatsApp, papel e memória. O **Conecta Sabor** reúne tudo em um único fluxo: o cliente acessa o cardápio do restaurante, o pedido chega à cozinha em tempo real, o salão acompanha as mesas e a entrega é atribuída a um entregador.
**Diferencial:** canal próprio do restaurante. Não cobra comissão por pedido e não coloca o cliente numa vitrine com concorrentes. Cada restaurante tem seu **link e QR Code**, e quem abre já cai direto no cardápio dele.
## Perfis de usuário e permissões
| Perfil | Como se cadastra | O que acessa |
|---|---|---|
| **Dono(a)** | Cadastro do restaurante (nome, CNPJ, responsável, e-mail e senha) | Tudo: cardápio, pedidos, mesas, cozinha, relatórios, área do entregador e links da equipe |
| **Funcionário do salão** | Link enviado pelo dono | Mesas, painel de pedidos e disponibilidade do cardápio |
| **Cozinha** | Link enviado pelo dono | Tela da cozinha e cardápio (adiciona, edita e marca disponibilidade) |
| **Entregador** | Link enviado pelo dono | Área do entregador: entregas disponíveis, minhas rotas, mapa e confirmação de entrega |
| **Cliente** | Link ou QR Code do restaurante (nome, e-mail e senha, ou Google) | Cardápio, carrinho, acompanhamento do pedido em tempo real e NFC-e simulada |
Funcionários, cozinha e entregadores informam apenas **nome, e-mail e senha** (ou Google). Só o dono exclui itens do cardápio e exclui mesas.
## Funcionalidades
**Cadastro e login** — Escolha do tipo antes de cadastrar. Cadastro do restaurante com validação e bloqueio de CNPJ duplicado. Login com e-mail/senha ou Google, **Manter conectado** e **Esqueci minha senha**. Telas protegidas por perfil.
**Link e QR Code** — Página pública `/r/ID` sem login para ver. Sistema lembra o último restaurante. Dono copia link, baixa QR Code e gera links da equipe.
**Cardápio** — Cadastro, edição e exclusão com foto, descrição, preço e categoria. Promoção, combo do dia e combo da semana. Interruptor de disponibilidade. Cliente vê apenas disponíveis, em tempo real.
**Pedidos, cozinha e mesas** — Painel em colunas por status, em tempo real, com tempo de espera e alerta de **atraso (25 min)**. Novo pedido de balcão/telefone. Mesas: adicionar, lançar pedido, ver total e fechar conta. Cozinha: iniciar preparo e marcar pronto, com aviso sonoro opcional. Atribuição de entregador.
**Carrinho do cliente (Sprint 3/4)** — Carrinho em 3 passos (carrinho → retirada/entrega), observação por item, busca automática de endereço por CEP (ViaCEP), pedido com status `recebido` e acompanhamento por ID sem precisar estar logado.
**Área do entregador (Sprint 3/4)** — Abas Disponíveis / Minhas Rotas, aceitar entrega (vira `saiu_entrega`), abrir endereço no Google Maps por link externo e finalizar (vira `finalizado` + `finalizadoEm`).
**Nota fiscal simulada NFC-e (Sprint 4)** — Visualização, impressão e download `.txt`. Número, chave de 44 dígitos simulada e dados do restaurante salvos no pedido. **Não é válida na SEFAZ.** Botão só para pedido `finalizado`.
**Relatórios (Sprint 4)** — Faturamento = soma de não cancelados. Ticket médio = faturamento / não cancelados. Tempo médio de entrega = média de `finalizado - criado` só para entregas finalizadas, descartando acima de 240 min. Distribuição por modalidade + histórico com busca e filtro.
**Tema claro/escuro** — Botão no painel alterna `data-cs-tema` e salva em `localStorage` (`cs-tema`).
## Status do pedido
```
Recebido → Em preparo → Pronto → Finalizado
                              └──→ Saiu para entrega → Finalizado (somente entrega)
Cancelado (a qualquer momento antes de finalizar)
```
| Quem muda | Etapas |
|---|---|
| Cozinha | Recebido → Em preparo → Pronto |
| Salão | Pronto → Finalizado (servido ou retirado) e Saiu para entrega → Finalizado; cancelamento; escolha do entregador |
| Entregador | Pronto → Saiu para entrega → Finalizado |
| Dono | Todas |
Status gravado em minúsculas: `recebido`, `em_preparo`, `pronto`, `saiu_entrega`, `finalizado`, `cancelado`. "Entregue" é só o texto do botão do entregador. "Atrasado" não é status gravado: tela marca pedidos com mais de 25 min em Recebido/Em preparo.
## Tecnologias
- HTML, CSS e JavaScript — React 19.3.1 com Vite 8.3.4
- React-Bootstrap 2.10.10 e Bootstrap 5.3.8 — React Router 7.18.4
- Firebase 13.1.0: Authentication e Firestore — qrcode.react 4.2.0 (QR Code)
- ViaCEP (busca de endereço, sem chave) — Google Maps por link externo (`maps/search/?api=1&query=`)
- Git, GitHub e Trello
## Rotas
| Rota | Tela | Acesso |
|---|---|---|
| `/login` | Login | Público |
| `/cadastro` | Escolha do tipo | Público |
| `/cadastro/restaurante` | Cadastro do restaurante | Público |
| `/cadastro/cliente` | Cadastro do cliente | Público |
| `/convite/:restauranteId/:tipo` | Cadastro de equipe | Público (link) |
| `/r/:restauranteId` | Página e cardápio | Público |
| `/painel` | Painel principal | Dono, salão e cozinha |
| `/painel/cardapio` | Gestão do cardápio | Dono, salão e cozinha |
| `/painel/pedidos` | Painel de pedidos | Dono e salão |
| `/painel/mesas` | Mesas | Dono e salão |
| `/painel/cozinha` | Cozinha | Dono e cozinha |
| `/cliente` | Início do cliente | Cliente |
| `/entregador` | Área do entregador | **Entregador e Dono** |
## Modelo de dados (Firestore)
| Coleção | Principais campos |
|---|---|
| `usuarios` | nome, email, perfil (`dono`, `funcionario`, `cozinha`, `entregador`, `cliente`), restauranteId (`null` para cliente), status |
| `restaurantes` | nome, cnpj, donoId, donoNome, criadoEm |
| `cardapio` | restauranteId, nome, descricao, preco, precoPromocional, categoria, oferta, disponivel, imagemUrl |
| `mesas` | restauranteId, numero, status (`livre` ou `ocupada`), criadoEm |
| `pedidos` | restauranteId, tipo (`mesa`, `retirada`, `entrega`), itens (com observação), total, status, statusAtualizadoEm, finalizadoEm, mesaId, mesaNumero, contaAberta, clienteNome, clienteTelefone, clienteUid, endereco, entregadorId, entregadorNome, origem (`app_cliente` / `balcao`), criadoPor, criadoEm, observacoes, formaPagamento, restauranteNome, restauranteCnpj, restauranteEndereco, notaFiscal |
## Como executar
**Pré-requisitos:** Node.js 20 ou superior e um projeto no Firebase.
```bash
git clone https://github.com/Suyane26/Conecta-Sabor.git
cd Conecta-Sabor
npm install
npm run dev
```
Abra `http://localhost:5173`.
### Variáveis de ambiente
Crie `.env` na raiz:
```env
VITE_API_KEY=
VITE_AUTH_DOMAIN=
VITE_PROJECT_ID=
VITE_STORAGE_BUCKET=
VITE_MESSAGING_SENDER_ID=
VITE_APP_ID=
VITE_MEASUREMENT_ID=
```
O `.env` não vai para o GitHub.
### Configuração do Firebase
1. **Authentication → Sign-in method:** E-mail/senha e Google.
2. **Firestore Database:** crie o banco (região `southamerica-east1`) e publique as regras do arquivo `firestore.rules` na raiz do projeto.
As regras restringem por perfil + `restauranteId`. Exceções públicas intencionais: `restaurantes` leitura única, `cardapio` disponível e `pedidos` leitura única por ID (rastreio do cliente). Listagem de pedidos só para equipe do restaurante. Nunca há `allow read, write: if request.auth != null` genérico.
## Estrutura de pastas
```
src/
├── components/   # CardapioCliente, CarrinhoCliente, StatusPedido, NotaFiscalModal, RelatoriosModal, Entregador (via pages), QuadroPedidos, NovoPedido, RotaProtegida, AlertaNotificacao
├── contexts/     # AuthContext
├── hooks/        # usePedidosAtivos, useAgora
├── pages/        # Login, Cadastro*, ClienteInicio, Dashboard, GestaoCardapio, PainelPedidos, Mesas, Cozinha, PaginaRestaurante, Entregador
├── utils/        # cnpj, formatar, imagem, pedidos, relatorios, notaFiscal, tema, alerta, RestauranteAtual
├── firebase.jsx  # Conexão com o Firebase
├── App.jsx       # Rotas
└── index.css     # Estilos globais e paleta Ember POS
firestore.rules    # Regras seguras por perfil + restaurante
```
## Decisões técnicas
- **100% gratuito:** só plano Spark. Sem Storage nem Cloud Functions.
- **Fotos:** reduzidas no navegador (até 640 px, JPEG) e salvas no Firestore.
- **Tempo real:** `onSnapshot` em cozinha, painel, mesas e vitrine.
- **Mobile:** mesma aplicação responsiva no navegador.
- **Paleta Ember POS:** fundo `#121214`, superfícies `#1e1e24`, `#26262f`, `#32323d`, verde `#10b981`, laranja `#ea580c`, âmbar `#f59e0b`, perigo `#ef4444`, claro `#f6f6f4`. Fontes: DM Sans + Space Grotesk.
- **Segurança:** regras no Firestore + `RotaProtegida` no front. Front sozinho não protege; a regra é quem barra.
## Fluxo de trabalho (Git)
- `main` sempre estável. Feature em branch própria e PR. Commits `feat:`, `fix:`, `docs:`, `chore:`.
## Gestão do projeto
4 sprints no Trello: 1. Planejamento e Fundamentos, 2. Aplicação Web, 3. Mobile (cliente e entregador), 4. Nota Fiscal, Relatórios e Fechamento.
## Equipe
| Integrante | Papel |
|---|---|
| Suyane Pereira Costa | Gerente de Projeto e Desenvolvedora |
| Sálua Rayane Melo | Desenvolvedora e Teste e Qualidade |
| Wesley Amorim Campelo | Desenvolvedor e Teste e Qualidade |
## Status e próximos passos
**Concluído (Sprint 4):** cadastro/login por perfil, link/QR Code, cardápio, vitrine, painel, mesas, cozinha, carrinho, entregador, NFC-e simulada, relatórios, tema e regras por perfil.
**Próximos passos:** gateway de pagamento real, NFC-e real via SEFAZ, push notification, PWA e publicação no Firebase Hosting.
