import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { naoEncontrado } from '../../lib/app-error.js';
import { booleanoQuery, dataOpcional, parseId } from '../../utils/params.js';
import { includeBeneficio, serializarBeneficio } from './beneficios.mapper.js';
import { montarFiltro } from './beneficios.service.js';

export const beneficiosAdminRoutes = Router();

const beneficioSchema = z
  .object({
    titulo: z.string().trim().min(3, 'O título deve ter pelo menos 3 caracteres.'),
    descricao: z.string().trim().min(10, 'A descrição deve ter pelo menos 10 caracteres.'),
    tipoDesconto: z.enum(['PERCENTUAL', 'VALOR', 'BRINDE'], 'Tipo de desconto inválido.'),
    valorDesconto: z.coerce.number().positive('O valor do desconto deve ser positivo.').nullable().optional(),
    condicoes: z.string().trim().min(3, 'Informe as condições de uso.'),
    validoAte: dataOpcional,
    destaque: z.boolean().default(false),
    exclusivoAssinante: z.boolean().default(false),
    limitePorUsuario: z.coerce.number().int().positive('O limite deve ser maior que zero.').nullable().optional(),
    ativo: z.boolean().default(true),
    estabelecimentoId: z.coerce.number().int().positive('Selecione o estabelecimento.'),
    categoriaId: z.coerce.number().int().positive('Selecione a categoria.'),
  })
  .superRefine((b, ctx) => {
    if (b.tipoDesconto === 'BRINDE') return;
    if (b.valorDesconto == null) {
      ctx.addIssue({ code: 'custom', path: ['valorDesconto'], message: 'Informe o valor do desconto.' });
    } else if (b.tipoDesconto === 'PERCENTUAL' && b.valorDesconto > 100) {
      ctx.addIssue({ code: 'custom', path: ['valorDesconto'], message: 'O percentual deve estar entre 1 e 100.' });
    }
  })
  .transform((b) => ({
    ...b,
    valorDesconto: b.tipoDesconto === 'BRINDE' ? null : (b.valorDesconto ?? null),
    validoAte: b.validoAte ?? null,
    limitePorUsuario: b.limitePorUsuario ?? null,
  }));

const filtrosAdmin = z.object({
  busca: z.string().trim().optional().transform((v) => v || undefined),
  categoria: z.string().optional().transform((v) => v || undefined),
  ativo: booleanoQuery,
});

beneficiosAdminRoutes.get('/', async (req, res) => {
  const { ativo, ...filtros } = filtrosAdmin.parse(req.query);
  const lista = await prisma.beneficio.findMany({
    where: { AND: [montarFiltro(filtros), ativo === undefined ? {} : { ativo }] },
    include: includeBeneficio,
    orderBy: { criadoEm: 'desc' },
  });
  res.json(lista.map((b) => serializarBeneficio(b)));
});

beneficiosAdminRoutes.get('/:id', async (req, res) => {
  const b = await prisma.beneficio.findUnique({ where: { id: parseId(req.params.id) }, include: includeBeneficio });
  if (!b) throw naoEncontrado('Benefício');
  res.json(serializarBeneficio(b));
});

beneficiosAdminRoutes.post('/', async (req, res) => {
  const b = await prisma.beneficio.create({ data: beneficioSchema.parse(req.body), include: includeBeneficio });
  res.status(201).json(serializarBeneficio(b));
});

beneficiosAdminRoutes.put('/:id', async (req, res) => {
  const b = await prisma.beneficio.update({
    where: { id: parseId(req.params.id) },
    data: beneficioSchema.parse(req.body),
    include: includeBeneficio,
  });
  res.json(serializarBeneficio(b));
});

beneficiosAdminRoutes.patch('/:id/ativo', async (req, res) => {
  const { ativo } = z.object({ ativo: z.boolean() }).parse(req.body);
  const b = await prisma.beneficio.update({ where: { id: parseId(req.params.id) }, data: { ativo }, include: includeBeneficio });
  res.json(serializarBeneficio(b));
});

/** Remove o benefício; se já houver resgates, apenas desativa para preservar o histórico. */
beneficiosAdminRoutes.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const usos = await prisma.resgate.count({ where: { beneficioId: id } });
  if (usos > 0) {
    await prisma.beneficio.update({ where: { id }, data: { ativo: false } });
    return res.json({ removido: false, mensagem: 'O benefício possui resgates registrados e foi desativado.' });
  }
  await prisma.beneficio.delete({ where: { id } });
  res.json({ removido: true, mensagem: 'Benefício removido.' });
});
