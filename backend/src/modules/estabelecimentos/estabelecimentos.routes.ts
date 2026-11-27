import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { naoEncontrado } from '../../lib/app-error.js';
import { autenticacaoOpcional } from '../../middlewares/auth.js';
import { parseId } from '../../utils/params.js';
import { disponivel, listarPublico } from '../beneficios/beneficios.service.js';

export const estabelecimentosRoutes = Router();

estabelecimentosRoutes.get('/', async (req, res) => {
  const { categoria } = z.object({ categoria: z.string().optional() }).parse(req.query);
  const lista = await prisma.estabelecimento.findMany({
    where: { ativo: true, ...(categoria && { categoria: { slug: categoria } }) },
    include: { categoria: true, _count: { select: { beneficios: { where: disponivel() } } } },
    orderBy: { nome: 'asc' },
  });
  res.json(lista.map(({ _count, ...e }) => ({ ...e, totalBeneficios: _count.beneficios })));
});

/** Perfil público do parceiro (RF08) com seus benefícios disponíveis. */
estabelecimentosRoutes.get('/:id', autenticacaoOpcional, async (req, res) => {
  const id = parseId(req.params.id);
  const estabelecimento = await prisma.estabelecimento.findFirst({ where: { id, ativo: true }, include: { categoria: true } });
  if (!estabelecimento) throw naoEncontrado('Estabelecimento');
  res.json({ ...estabelecimento, beneficios: await listarPublico({ estabelecimentoId: id }, req.usuario?.id) });
});

export const estabelecimentosAdminRoutes = Router();

const textoOpcional = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((v) => v || null);

const estabelecimentoSchema = z.object({
  nome: z.string().trim().min(2, 'Informe o nome do estabelecimento.'),
  descricao: z.string().trim().min(10, 'A descrição deve ter pelo menos 10 caracteres.'),
  endereco: z.string().trim().min(5, 'Informe o endereço.'),
  bairro: z.string().trim().min(2, 'Informe o bairro.'),
  cidade: z.string().trim().min(2).default('Criciúma - SC'),
  telefone: textoOpcional,
  whatsapp: textoOpcional,
  instagram: textoOpcional,
  site: textoOpcional,
  ativo: z.boolean().default(true),
  categoriaId: z.coerce.number().int().positive('Selecione a categoria.'),
});

estabelecimentosAdminRoutes.get('/', async (_req, res) => {
  const lista = await prisma.estabelecimento.findMany({
    include: { categoria: true, _count: { select: { beneficios: true } } },
    orderBy: { nome: 'asc' },
  });
  res.json(lista.map(({ _count, ...e }) => ({ ...e, totalBeneficios: _count.beneficios })));
});

estabelecimentosAdminRoutes.post('/', async (req, res) => {
  const e = await prisma.estabelecimento.create({ data: estabelecimentoSchema.parse(req.body), include: { categoria: true } });
  res.status(201).json(e);
});

estabelecimentosAdminRoutes.put('/:id', async (req, res) => {
  const e = await prisma.estabelecimento.update({
    where: { id: parseId(req.params.id) },
    data: estabelecimentoSchema.parse(req.body),
    include: { categoria: true },
  });
  res.json(e);
});

/** Remove o parceiro; se possuir benefícios, apenas desativa. */
estabelecimentosAdminRoutes.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const beneficios = await prisma.beneficio.count({ where: { estabelecimentoId: id } });
  if (beneficios > 0) {
    await prisma.estabelecimento.update({ where: { id }, data: { ativo: false } });
    return res.json({ removido: false, mensagem: 'O estabelecimento possui benefícios cadastrados e foi desativado.' });
  }
  await prisma.estabelecimento.delete({ where: { id } });
  res.json({ removido: true, mensagem: 'Estabelecimento removido.' });
});
