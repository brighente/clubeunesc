-- CreateEnum
CREATE TYPE "Papel" AS ENUM ('ALUNO', 'ADMIN');

-- CreateEnum
CREATE TYPE "SituacaoAcademica" AS ENUM ('ATIVO', 'TRANCADO', 'FORMADO');

-- CreateEnum
CREATE TYPE "PlanoAssinatura" AS ENUM ('MENSAL', 'SEMESTRAL');

-- CreateEnum
CREATE TYPE "StatusAssinatura" AS ENUM ('ATIVA', 'INATIVA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "TipoDesconto" AS ENUM ('PERCENTUAL', 'VALOR', 'BRINDE');

-- CreateEnum
CREATE TYPE "StatusResgate" AS ENUM ('GERADO', 'UTILIZADO', 'EXPIRADO');

-- CreateTable
CREATE TABLE "registros_academicos" (
    "id" SERIAL NOT NULL,
    "ra" CHAR(6) NOT NULL,
    "cpf" CHAR(11) NOT NULL,
    "nome" TEXT NOT NULL,
    "emailInstitucional" TEXT NOT NULL,
    "curso" TEXT NOT NULL,
    "fase" INTEGER NOT NULL,
    "situacao" "SituacaoAcademica" NOT NULL DEFAULT 'ATIVO',

    CONSTRAINT "registros_academicos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "papel" "Papel" NOT NULL DEFAULT 'ALUNO',
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "registroAcademicoId" INTEGER,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assinaturas" (
    "id" SERIAL NOT NULL,
    "plano" "PlanoAssinatura" NOT NULL,
    "status" "StatusAssinatura" NOT NULL DEFAULT 'ATIVA',
    "valor" DECIMAL(10,2) NOT NULL,
    "inicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fim" TIMESTAMP(3) NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuarioId" INTEGER NOT NULL,

    CONSTRAINT "assinaturas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorias" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "descricao" TEXT,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estabelecimentos" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "bairro" TEXT NOT NULL,
    "cidade" TEXT NOT NULL DEFAULT 'Criciúma - SC',
    "telefone" TEXT,
    "whatsapp" TEXT,
    "instagram" TEXT,
    "site" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "categoriaId" INTEGER NOT NULL,

    CONSTRAINT "estabelecimentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "beneficios" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "tipoDesconto" "TipoDesconto" NOT NULL,
    "valorDesconto" DECIMAL(10,2),
    "condicoes" TEXT NOT NULL,
    "validoAte" TIMESTAMP(3),
    "destaque" BOOLEAN NOT NULL DEFAULT false,
    "exclusivoAssinante" BOOLEAN NOT NULL DEFAULT false,
    "limitePorUsuario" INTEGER,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "estabelecimentoId" INTEGER NOT NULL,
    "categoriaId" INTEGER NOT NULL,

    CONSTRAINT "beneficios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "favoritos" (
    "usuarioId" INTEGER NOT NULL,
    "beneficioId" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favoritos_pkey" PRIMARY KEY ("usuarioId","beneficioId")
);

-- CreateTable
CREATE TABLE "resgates" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "status" "StatusResgate" NOT NULL DEFAULT 'GERADO',
    "geradoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraEm" TIMESTAMP(3) NOT NULL,
    "utilizadoEm" TIMESTAMP(3),
    "usuarioId" INTEGER NOT NULL,
    "beneficioId" INTEGER NOT NULL,

    CONSTRAINT "resgates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "registros_academicos_ra_key" ON "registros_academicos"("ra");

-- CreateIndex
CREATE UNIQUE INDEX "registros_academicos_cpf_key" ON "registros_academicos"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "registros_academicos_emailInstitucional_key" ON "registros_academicos"("emailInstitucional");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_registroAcademicoId_key" ON "usuarios"("registroAcademicoId");

-- CreateIndex
CREATE INDEX "assinaturas_usuarioId_status_idx" ON "assinaturas"("usuarioId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_nome_key" ON "categorias"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_slug_key" ON "categorias"("slug");

-- CreateIndex
CREATE INDEX "beneficios_categoriaId_idx" ON "beneficios"("categoriaId");

-- CreateIndex
CREATE INDEX "beneficios_estabelecimentoId_idx" ON "beneficios"("estabelecimentoId");

-- CreateIndex
CREATE UNIQUE INDEX "resgates_codigo_key" ON "resgates"("codigo");

-- CreateIndex
CREATE INDEX "resgates_usuarioId_idx" ON "resgates"("usuarioId");

-- CreateIndex
CREATE INDEX "resgates_beneficioId_idx" ON "resgates"("beneficioId");

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_registroAcademicoId_fkey" FOREIGN KEY ("registroAcademicoId") REFERENCES "registros_academicos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assinaturas" ADD CONSTRAINT "assinaturas_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estabelecimentos" ADD CONSTRAINT "estabelecimentos_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "beneficios" ADD CONSTRAINT "beneficios_estabelecimentoId_fkey" FOREIGN KEY ("estabelecimentoId") REFERENCES "estabelecimentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "beneficios" ADD CONSTRAINT "beneficios_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favoritos" ADD CONSTRAINT "favoritos_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favoritos" ADD CONSTRAINT "favoritos_beneficioId_fkey" FOREIGN KEY ("beneficioId") REFERENCES "beneficios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resgates" ADD CONSTRAINT "resgates_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resgates" ADD CONSTRAINT "resgates_beneficioId_fkey" FOREIGN KEY ("beneficioId") REFERENCES "beneficios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
