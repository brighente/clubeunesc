import { Router } from 'express';
import { z } from 'zod';
import { autenticar } from '../../middlewares/auth.js';
import { RA_REGEX, cpfValido } from '../../utils/documentos.js';
import * as service from './auth.service.js';

export const authRoutes = Router();

const cadastroSchema = z.object({
  ra: z.string().trim().regex(RA_REGEX, 'O RA deve conter exatamente 6 números.'),
  cpf: z.string().refine(cpfValido, 'CPF inválido.'),
  email: z.string().trim().email('E-mail inválido.'),
  senha: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});

const loginSchema = z.object({
  login: z.string().trim().min(1, 'Informe seu RA ou e-mail.'),
  senha: z.string().min(1, 'Informe sua senha.'),
});

authRoutes.post('/cadastro', async (req, res) => {
  res.status(201).json(await service.cadastrar(cadastroSchema.parse(req.body)));
});

authRoutes.post('/login', async (req, res) => {
  const { login, senha } = loginSchema.parse(req.body);
  res.json(await service.login(login, senha));
});

authRoutes.get('/me', autenticar, async (req, res) => {
  res.json(await service.perfil(req.usuario!.id));
});
