# Clube UNESC

> Benefícios para quem estuda.

Este é o protótipo acadêmico da disciplina de **Engenharia de Software II**. A plataforma reúne em um só lugar descontos e benefícios de estabelecimentos parceiros para estudantes da UNESC.

**Equipe:** Aleckssander de Souza Rodrigues, Evandro da Cunha Filho, João Vitor Brighente de Souza e Vitor Gabriel Covre.

## Stack

| Parte | Tecnologia |
|---|---|
| Interface | React 19 + TypeScript + Vite, CSS puro (variáveis com a paleta da logo) |
| API | Node.js + Express 5 + TypeScript, validação com Zod, autenticação JWT |
| Banco | PostgreSQL 16 (Docker) |
| ORM | Prisma |
| Testes | Vitest |

## Como rodar

Pré-requisitos: Node 20+ e Docker.

```bash
npm install                      # instala backend e frontend (npm workspaces)
cp backend/.env.example backend/.env
npm run setup                    # sobe o Postgres (porta 5440), aplica as migrations e popula o banco
npm run dev                      # API em http://localhost:3333 e site em http://localhost:5173
```

Outros comandos:

```bash
npm test                          # testes das regras de negócio
npm run db:reset -w backend       # recria o banco do zero com o seed
npm run db:studio -w backend      # abre o Prisma Studio para inspecionar os dados
```

## Contas de demonstração

| Login | Senha | Perfil |
|---|---|---|
| `123456` | `senha123` | Aluna com matrícula ativa e **assinante** |
| `234567` | `senha123` | Aluno com matrícula ativa e sem assinatura |
| `345678` | `senha123` | Aluna com matrícula **trancada** (não pode resgatar benefícios) |
| `admin@clubeunesc.com.br` | `admin123` | Administrador |

Para testar o cadastro, use o **RA `456789`** com o **CPF `529.982.247-25`**.

## Dados simulados (mock)

Não há integração real com o sistema da UNESC. A tabela `registros_academicos` simula a base acadêmica e guarda RA (6 dígitos), CPF, curso, fase e situação (`ATIVO`, `TRANCADO` ou `FORMADO`). O cadastro só é aceito quando RA e CPF conferem com essa base e a matrícula está ativa.

O administrador pode alterar a situação das matrículas em **Admin › Base acadêmica**. Isso serve para demonstrar as regras de elegibilidade.

Todos os estabelecimentos, contatos, códigos e pagamentos são **fictícios** (RNF04).

## Regras de negócio do resgate

O código está em `backend/src/modules/resgates/resgates.regras.ts` e os testes em `backend/tests/`.

1. O usuário precisa ter vínculo acadêmico com matrícula **ativa**.
2. O benefício e o estabelecimento precisam estar **ativos**.
3. O benefício precisa estar dentro da **validade**.
4. Benefícios **exclusivos** exigem assinatura ativa.
5. O **limite de usos por aluno** é respeitado. Contam os códigos utilizados e os ainda válidos.
6. O código gerado (`CU-XXXXXX`) **expira em 15 minutos**. Se o aluno já tiver um código válido para o mesmo benefício, o sistema devolve esse mesmo código.
7. O administrador valida o código em **Admin › Validar resgates**, simulando o estabelecimento. Cada código só pode ser usado uma vez.

## Requisitos atendidos

| Requisito | Onde está |
|---|---|
| RF01 Lista de benefícios por categoria | Início e `/beneficios` |
| RF02 Busca por nome, estabelecimento ou produto | Barra de busca (início e listagem) |
| RF03 Filtro por categoria | Chips de categoria |
| RF04 Detalhes do benefício | `/beneficios/:id` |
| RF05 Resgate simulado com código | Botão "Resgatar" |
| RF06 Benefícios em destaque | Seções "Em destaque", "Mais resgatados" e "Novidades" |
| RF07 Favoritos | Coração nos cards e `/favoritos` |
| RF08 Dados dos parceiros | `/parceiros` e `/parceiros/:id` |
| Escopo 5.1–5.3 Cadastro, login e validação acadêmica | `/cadastro` e `/login` |
| Escopo 5.7–5.8 Gestão de estabelecimentos e benefícios | Painel admin |
| Escopo 5.9 Controle de assinaturas | `/conta` (aluno) e Admin › Alunos |
| Escopo 5.10 Utilização de benefícios | Regras de resgate e validação de código |

## Estrutura

```
backend/
  prisma/            schema.prisma, migrations e seed.ts
  src/modules/       auth, beneficios, categorias, estabelecimentos, favoritos, resgates, assinaturas, admin
  tests/             testes das regras de negócio
frontend/
  src/pages/         telas do aluno e admin/
  src/components/    componentes reutilizáveis
  src/styles/        tema.css (tokens de cor), base, componentes, páginas e admin
```
