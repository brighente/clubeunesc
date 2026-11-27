import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { naoEncontrado } from '../../lib/app-error.js';
import { autenticar } from '../../middlewares/auth.js';
import { parseId } from '../../utils/params.js';
import { includeBeneficio, serializarBeneficio } from '../beneficios/beneficios.mapper.js';

export const favoritosRoutes = Router();
favoritosRoutes.use(autenticar);

favoritosRoutes.get('/', async (req, res) => {
  const favoritos = await prisma.favorito.findMany({
    where: { usuarioId: req.usuario!.id },
    include: { beneficio: { include: includeBeneficio } },
    orderBy: { criadoEm: 'desc' },
  });
  const ids = new Set(favoritos.map((f) => f.beneficioId));
  res.json(favoritos.map((f) => serializarBeneficio(f.beneficio, ids)));
});

favoritosRoutes.post('/:beneficioId', async (req, res) => {
  const beneficioId = parseId(req.params.beneficioId);
  const usuarioId = req.usuario!.id;
  if (!(await prisma.beneficio.findUnique({ where: { id: beneficioId } }))) throw naoEncontrado('Benefício');
  await prisma.favorito.upsert({
    where: { usuarioId_beneficioId: { usuarioId, beneficioId } },
    create: { usuarioId, beneficioId },
    update: {},
  });
  res.status(201).json({ favorito: true });
});

favoritosRoutes.delete('/:beneficioId', async (req, res) => {
  await prisma.favorito.deleteMany({ where: { usuarioId: req.usuario!.id, beneficioId: parseId(req.params.beneficioId) } });
  res.json({ favorito: false });
});
