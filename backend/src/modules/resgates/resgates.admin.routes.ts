import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import * as service from './resgates.service.js';

export const resgatesAdminRoutes = Router();

resgatesAdminRoutes.get('/', async (req, res) => {
  const { status, busca } = z
    .object({
      status: z.enum(['GERADO', 'UTILIZADO', 'EXPIRADO']).optional(),
      busca: z.string().trim().optional(),
    })
    .parse(req.query);
  await service.expirarCodigos();
  const lista = await prisma.resgate.findMany({
    where: {
      status,
      ...(busca && {
        OR: [
          { codigo: { contains: busca, mode: 'insensitive' } },
          { usuario: { nome: { contains: busca, mode: 'insensitive' } } },
          { beneficio: { titulo: { contains: busca, mode: 'insensitive' } } },
        ],
      }),
    },
    include: { ...service.includeResgate, usuario: { include: { registroAcademico: true } } },
    orderBy: { geradoEm: 'desc' },
    take: 100,
  });
  res.json(
    lista.map((r) => ({
      ...service.serializarResgate(r),
      aluno: { nome: r.usuario.nome, ra: r.usuario.registroAcademico?.ra ?? null },
    })),
  );
});

resgatesAdminRoutes.post('/validar', async (req, res) => {
  const { codigo } = z.object({ codigo: z.string().trim().min(4, 'Informe o código.') }).parse(req.body);
  res.json(await service.validarCodigo(codigo));
});
