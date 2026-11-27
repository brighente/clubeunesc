import { Router } from 'express';
import { z } from 'zod';
import { autenticar } from '../../middlewares/auth.js';
import * as service from './assinaturas.service.js';

export const assinaturasRoutes = Router();

assinaturasRoutes.get('/planos', (_req, res) => {
  res.json(Object.entries(service.PLANOS).map(([id, p]) => ({ id, ...p })));
});

assinaturasRoutes.use(autenticar);

assinaturasRoutes.get('/minha', async (req, res) => {
  const atual = await service.obterAssinaturaAtual(req.usuario!.id);
  res.json({ atual: service.serializarAssinatura(atual), historico: await service.historico(req.usuario!.id) });
});

assinaturasRoutes.post('/', async (req, res) => {
  const { plano } = z.object({ plano: z.enum(['MENSAL', 'SEMESTRAL'], 'Plano inválido.') }).parse(req.body);
  const assinatura = await service.assinar(req.usuario!.id, plano);
  res.status(201).json(service.serializarAssinatura(assinatura));
});

assinaturasRoutes.post('/cancelar', async (req, res) => {
  const assinatura = await service.encerrar(req.usuario!.id, 'CANCELADA');
  res.json(service.serializarAssinatura(assinatura));
});
