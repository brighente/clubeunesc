import { Router } from 'express';
import { z } from 'zod';
import { autenticacaoOpcional } from '../../middlewares/auth.js';
import { booleanoQuery, parseId } from '../../utils/params.js';
import * as service from './beneficios.service.js';

export const beneficiosRoutes = Router();

export const filtrosSchema = z.object({
  busca: z.string().trim().max(100).optional().transform((v) => v || undefined),
  categoria: z.string().trim().optional().transform((v) => v || undefined),
  destaque: booleanoQuery,
  exclusivo: booleanoQuery,
  estabelecimentoId: z.coerce.number().int().positive().optional(),
  ordenar: z.enum(['recentes', 'populares', 'az', 'validade']).optional(),
  limite: z.coerce.number().int().min(1).max(100).optional(),
});

beneficiosRoutes.use(autenticacaoOpcional);

beneficiosRoutes.get('/', async (req, res) => {
  res.json(await service.listarPublico(filtrosSchema.parse(req.query), req.usuario?.id));
});

beneficiosRoutes.get('/:id', async (req, res) => {
  res.json(await service.detalhar(parseId(req.params.id), req.usuario?.id));
});
