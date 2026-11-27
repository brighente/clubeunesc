import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/error-handler.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { beneficiosRoutes } from './modules/beneficios/beneficios.routes.js';
import { categoriasRoutes } from './modules/categorias/categorias.routes.js';
import { estabelecimentosRoutes } from './modules/estabelecimentos/estabelecimentos.routes.js';
import { favoritosRoutes } from './modules/favoritos/favoritos.routes.js';
import { resgatesRoutes } from './modules/resgates/resgates.routes.js';
import { assinaturasRoutes } from './modules/assinaturas/assinaturas.routes.js';
import { adminRoutes } from './modules/admin/admin.routes.js';

export const app = express();

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/beneficios', beneficiosRoutes);
app.use('/api/estabelecimentos', estabelecimentosRoutes);
app.use('/api/favoritos', favoritosRoutes);
app.use('/api/resgates', resgatesRoutes);
app.use('/api/assinaturas', assinaturasRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));
app.use(errorHandler);
