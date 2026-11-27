import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../lib/app-error.js';
import { assinarToken } from '../../middlewares/auth.js';
import { RA_REGEX, somenteDigitos } from '../../utils/documentos.js';
import { obterAssinaturaAtual, serializarAssinatura } from '../assinaturas/assinaturas.service.js';

const SITUACAO_TEXTO = { ATIVO: 'ativa', TRANCADO: 'trancada', FORMADO: 'concluída (formado)' } as const;

export async function perfil(usuarioId: number) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    include: { registroAcademico: true },
  });
  if (!usuario) throw new AppError('Usuário não encontrado.', 401, 'NAO_AUTENTICADO');
  const assinatura = await obterAssinaturaAtual(usuario.id);
  const registro = usuario.registroAcademico;
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    papel: usuario.papel,
    criadoEm: usuario.criadoEm,
    registroAcademico: registro && {
      ra: registro.ra,
      curso: registro.curso,
      fase: registro.fase,
      situacao: registro.situacao,
      emailInstitucional: registro.emailInstitucional,
    },
    assinatura: serializarAssinatura(assinatura),
    /** Elegível aos benefícios: aluno com matrícula ativa (validação acadêmica - 5.3). */
    elegivel: registro?.situacao === 'ATIVO',
  };
}

interface DadosCadastro {
  ra: string;
  cpf: string;
  email: string;
  senha: string;
}

/** Cadastro com validação contra a base acadêmica simulada da UNESC. */
export async function cadastrar(dados: DadosCadastro) {
  const cpf = somenteDigitos(dados.cpf);
  const registro = await prisma.registroAcademico.findUnique({ where: { ra: dados.ra }, include: { usuario: true } });

  if (!registro || registro.cpf !== cpf) {
    throw new AppError('RA e CPF não conferem com a base acadêmica da UNESC.', 422, 'VALIDACAO_ACADEMICA');
  }
  if (registro.situacao !== 'ATIVO') {
    throw new AppError(
      `Sua matrícula está ${SITUACAO_TEXTO[registro.situacao]}. Apenas estudantes com matrícula ativa podem se cadastrar.`,
      403,
      'MATRICULA_INATIVA',
    );
  }
  if (registro.usuario) throw new AppError('Já existe uma conta para este RA. Faça login.', 409, 'RA_CADASTRADO');

  const email = dados.email.toLowerCase();
  if (await prisma.usuario.findUnique({ where: { email } })) {
    throw new AppError('Este e-mail já está em uso.', 409, 'EMAIL_EM_USO');
  }

  const usuario = await prisma.usuario.create({
    data: {
      nome: registro.nome,
      email,
      senhaHash: await bcrypt.hash(dados.senha, 10),
      registroAcademicoId: registro.id,
    },
  });
  return { token: assinarToken(usuario), usuario: await perfil(usuario.id) };
}

/** Login por e-mail ou RA (6 dígitos). */
export async function login(identificador: string, senha: string) {
  const valor = identificador.trim();
  const usuario = RA_REGEX.test(valor)
    ? (await prisma.registroAcademico.findUnique({ where: { ra: valor }, include: { usuario: true } }))?.usuario
    : await prisma.usuario.findUnique({ where: { email: valor.toLowerCase() } });

  if (!usuario || !(await bcrypt.compare(senha, usuario.senhaHash))) {
    throw new AppError('RA/e-mail ou senha incorretos.', 401, 'CREDENCIAIS_INVALIDAS');
  }
  return { token: assinarToken(usuario), usuario: await perfil(usuario.id) };
}
