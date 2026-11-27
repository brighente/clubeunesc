import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { AppError, naoEncontrado } from '../../lib/app-error.js';
import { autenticar, exigirPapel } from '../../middlewares/auth.js';
import { RA_REGEX, cpfValido, somenteDigitos } from '../../utils/documentos.js';
import { parseId } from '../../utils/params.js';
import { beneficiosAdminRoutes } from '../beneficios/beneficios.admin.routes.js';
import { categoriasAdminRoutes } from '../categorias/categorias.routes.js';
import { estabelecimentosAdminRoutes } from '../estabelecimentos/estabelecimentos.routes.js';
import { resgatesAdminRoutes } from '../resgates/resgates.admin.routes.js';
import { expirarCodigos } from '../resgates/resgates.service.js';
import * as assinaturas from '../assinaturas/assinaturas.service.js';

export const adminRoutes = Router();
adminRoutes.use(autenticar, exigirPapel('ADMIN'));

adminRoutes.use('/beneficios', beneficiosAdminRoutes);
adminRoutes.use('/categorias', categoriasAdminRoutes);
adminRoutes.use('/estabelecimentos', estabelecimentosAdminRoutes);
adminRoutes.use('/resgates', resgatesAdminRoutes);

adminRoutes.get('/dashboard', async (_req, res) => {
  await expirarCodigos();
  const agora = new Date();
  const [alunos, assinantes, beneficiosAtivos, estabelecimentos, porStatus, top] = await Promise.all([
    prisma.usuario.count({ where: { papel: 'ALUNO' } }),
    prisma.assinatura.count({ where: { status: 'ATIVA', fim: { gte: agora } } }),
    prisma.beneficio.count({ where: { ativo: true } }),
    prisma.estabelecimento.count({ where: { ativo: true } }),
    prisma.resgate.groupBy({ by: ['status'], _count: true }),
    prisma.beneficio.findMany({
      orderBy: { resgates: { _count: 'desc' } },
      take: 5,
      include: { estabelecimento: true, _count: { select: { resgates: true } } },
    }),
  ]);
  const resgates = Object.fromEntries(porStatus.map((s) => [s.status, s._count]));
  res.json({
    alunos,
    assinantes,
    beneficiosAtivos,
    estabelecimentos,
    resgates: {
      total: porStatus.reduce((acc, s) => acc + s._count, 0),
      utilizados: resgates.UTILIZADO ?? 0,
      gerados: resgates.GERADO ?? 0,
      expirados: resgates.EXPIRADO ?? 0,
    },
    maisResgatados: top.map((b) => ({ id: b.id, titulo: b.titulo, estabelecimento: b.estabelecimento.nome, total: b._count.resgates })),
  });
});

/* ---------- Alunos e controle de assinaturas (escopo 5.9) ---------- */

adminRoutes.get('/alunos', async (req, res) => {
  const { busca } = z.object({ busca: z.string().trim().optional() }).parse(req.query);
  const contains = { contains: busca ?? '', mode: 'insensitive' as const };
  const alunos = await prisma.usuario.findMany({
    where: {
      papel: 'ALUNO',
      ...(busca && { OR: [{ nome: contains }, { email: contains }, { registroAcademico: { ra: { contains: busca } } }] }),
    },
    include: {
      registroAcademico: true,
      assinaturas: { where: { status: 'ATIVA', fim: { gte: new Date() } }, take: 1, orderBy: { fim: 'desc' } },
      _count: { select: { resgates: true } },
    },
    orderBy: { nome: 'asc' },
  });
  res.json(
    alunos.map((a) => ({
      id: a.id,
      nome: a.nome,
      email: a.email,
      criadoEm: a.criadoEm,
      ra: a.registroAcademico?.ra ?? null,
      curso: a.registroAcademico?.curso ?? null,
      situacao: a.registroAcademico?.situacao ?? null,
      assinatura: assinaturas.serializarAssinatura(a.assinaturas[0] ?? null),
      totalResgates: a._count.resgates,
    })),
  );
});

adminRoutes.patch('/alunos/:id/assinatura', async (req, res) => {
  const usuarioId = parseId(req.params.id);
  const { acao, plano } = z
    .object({ acao: z.enum(['ativar', 'inativar']), plano: z.enum(['MENSAL', 'SEMESTRAL']).default('MENSAL') })
    .parse(req.body);
  const usuario = await prisma.usuario.findFirst({ where: { id: usuarioId, papel: 'ALUNO' } });
  if (!usuario) throw naoEncontrado('Aluno');
  const assinatura =
    acao === 'ativar' ? await assinaturas.assinar(usuarioId, plano) : await assinaturas.encerrar(usuarioId, 'INATIVA');
  res.json(assinaturas.serializarAssinatura(assinatura));
});

/* ---------- Base acadêmica simulada (substitui a integração com o sistema da UNESC) ---------- */

adminRoutes.get('/registros-academicos', async (req, res) => {
  const { busca, situacao } = z
    .object({ busca: z.string().trim().optional(), situacao: z.enum(['ATIVO', 'TRANCADO', 'FORMADO']).optional() })
    .parse(req.query);
  const contains = { contains: busca ?? '', mode: 'insensitive' as const };
  const registros = await prisma.registroAcademico.findMany({
    where: {
      situacao,
      ...(busca && { OR: [{ nome: contains }, { ra: { contains: busca } }, { curso: contains }] }),
    },
    include: { usuario: { select: { id: true } } },
    orderBy: { nome: 'asc' },
  });
  res.json(registros.map(({ usuario, ...r }) => ({ ...r, possuiConta: Boolean(usuario) })));
});

const registroSchema = z.object({
  ra: z.string().trim().regex(RA_REGEX, 'O RA deve conter exatamente 6 números.'),
  cpf: z.string().refine(cpfValido, 'CPF inválido.').transform(somenteDigitos),
  nome: z.string().trim().min(3, 'Informe o nome completo.'),
  curso: z.string().trim().min(3, 'Informe o curso.'),
  fase: z.coerce.number().int().min(1).max(12),
  situacao: z.enum(['ATIVO', 'TRANCADO', 'FORMADO']).default('ATIVO'),
});

adminRoutes.post('/registros-academicos', async (req, res) => {
  const dados = registroSchema.parse(req.body);
  const existente = await prisma.registroAcademico.findFirst({ where: { OR: [{ ra: dados.ra }, { cpf: dados.cpf }] } });
  if (existente) throw new AppError('Já existe um registro com este RA ou CPF.', 409, 'DUPLICADO');
  const registro = await prisma.registroAcademico.create({
    data: { ...dados, emailInstitucional: `${dados.ra}@unesc.net` },
  });
  res.status(201).json({ ...registro, possuiConta: false });
});

adminRoutes.patch('/registros-academicos/:id', async (req, res) => {
  const { situacao } = z.object({ situacao: z.enum(['ATIVO', 'TRANCADO', 'FORMADO']) }).parse(req.body);
  const registro = await prisma.registroAcademico.update({
    where: { id: parseId(req.params.id) },
    data: { situacao },
    include: { usuario: { select: { id: true } } },
  });
  const { usuario, ...r } = registro;
  res.json({ ...r, possuiConta: Boolean(usuario) });
});
