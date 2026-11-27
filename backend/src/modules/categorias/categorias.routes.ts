import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../lib/app-error.js';
import { parseId } from '../../utils/params.js';
import { disponivel } from '../beneficios/beneficios.service.js';

export const categoriasRoutes = Router();

/** Lista pública com a quantidade de benefícios disponíveis em cada categoria. */
categoriasRoutes.get('/', async (_req, res) => {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nome: 'asc' },
    include: { _count: { select: { beneficios: { where: disponivel() } } } },
  });
  res.json(categorias.map(({ _count, ...c }) => ({ ...c, totalBeneficios: _count.beneficios })));
});

export const categoriasAdminRoutes = Router();

const slugify = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const categoriaSchema = z
  .object({
    nome: z.string().trim().min(3, 'O nome deve ter pelo menos 3 caracteres.'),
    descricao: z.string().trim().nullable().optional(),
  })
  .transform((c) => ({ ...c, descricao: c.descricao || null, slug: slugify(c.nome) }));

categoriasAdminRoutes.get('/', async (_req, res) => {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nome: 'asc' },
    include: { _count: { select: { beneficios: true, estabelecimentos: true } } },
  });
  res.json(
    categorias.map(({ _count, ...c }) => ({ ...c, totalBeneficios: _count.beneficios, totalEstabelecimentos: _count.estabelecimentos })),
  );
});

categoriasAdminRoutes.post('/', async (req, res) => {
  res.status(201).json(await prisma.categoria.create({ data: categoriaSchema.parse(req.body) }));
});

categoriasAdminRoutes.put('/:id', async (req, res) => {
  res.json(await prisma.categoria.update({ where: { id: parseId(req.params.id) }, data: categoriaSchema.parse(req.body) }));
});

categoriasAdminRoutes.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const [beneficios, estabelecimentos] = await Promise.all([
    prisma.beneficio.count({ where: { categoriaId: id } }),
    prisma.estabelecimento.count({ where: { categoriaId: id } }),
  ]);
  if (beneficios + estabelecimentos > 0) {
    throw new AppError('Não é possível remover: há benefícios ou estabelecimentos nesta categoria.', 409, 'EM_USO');
  }
  await prisma.categoria.delete({ where: { id } });
  res.json({ removido: true });
});
