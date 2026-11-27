import { Router } from 'express';
import { z } from 'zod';
import { autenticar } from '../../middlewares/auth.js';
import * as service from './resgates.service.js';

export const resgatesRoutes = Router();
resgatesRoutes.use(autenticar);

resgatesRoutes.get('/', async (req, res) => {
  res.json(await service.listarDoUsuario(req.usuario!.id));
});

resgatesRoutes.post('/', async (req, res) => {
  const { beneficioId } = z.object({ beneficioId: z.coerce.number().int().positive() }).parse(req.body);
  const { resgate, reaproveitado } = await service.resgatar(req.usuario!.id, beneficioId);
  res.status(reaproveitado ? 200 : 201).json({ ...resgate, reaproveitado });
});
