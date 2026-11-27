import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma.js';
import { AppError, naoEncontrado } from '../../lib/app-error.js';
import { gerarCodigoResgate } from '../../utils/codigo.js';
import { obterAssinaturaAtual } from '../assinaturas/assinaturas.service.js';
import { calcularExpiracao, verificarElegibilidade } from './resgates.regras.js';

export const includeResgate = {
  beneficio: { include: { estabelecimento: true, categoria: true } },
} as const;

type ResgateCompleto = Prisma.ResgateGetPayload<{ include: typeof includeResgate }>;

export const serializarResgate = (r: ResgateCompleto) => ({
  id: r.id,
  codigo: r.codigo,
  status: r.status,
  geradoEm: r.geradoEm,
  expiraEm: r.expiraEm,
  utilizadoEm: r.utilizadoEm,
  beneficio: {
    id: r.beneficio.id,
    titulo: r.beneficio.titulo,
    tipoDesconto: r.beneficio.tipoDesconto,
    valorDesconto: r.beneficio.valorDesconto === null ? null : Number(r.beneficio.valorDesconto),
    condicoes: r.beneficio.condicoes,
    categoria: { nome: r.beneficio.categoria.nome, slug: r.beneficio.categoria.slug },
    estabelecimento: { id: r.beneficio.estabelecimento.id, nome: r.beneficio.estabelecimento.nome },
  },
});

/** Marca como EXPIRADO os códigos gerados cujo prazo passou. */
export async function expirarCodigos(filtro: Prisma.ResgateWhereInput = {}) {
  await prisma.resgate.updateMany({
    where: { ...filtro, status: 'GERADO', expiraEm: { lt: new Date() } },
    data: { status: 'EXPIRADO' },
  });
}

/** Usos que contam no limite: utilizados + códigos ainda válidos. */
export async function contarUsos(usuarioId: number, beneficioId: number) {
  await expirarCodigos({ usuarioId, beneficioId });
  return prisma.resgate.count({ where: { usuarioId, beneficioId, status: { in: ['GERADO', 'UTILIZADO'] } } });
}

/** Solicita o resgate (RF05 / escopo 5.10): verifica as regras e gera o código fictício. */
export async function resgatar(usuarioId: number, beneficioId: number) {
  const [usuario, beneficio] = await Promise.all([
    prisma.usuario.findUnique({ where: { id: usuarioId }, include: { registroAcademico: true } }),
    prisma.beneficio.findUnique({ where: { id: beneficioId }, include: { estabelecimento: true } }),
  ]);
  if (!usuario) throw new AppError('Usuário não encontrado.', 401);
  if (!beneficio) throw naoEncontrado('Benefício');

  await expirarCodigos({ usuarioId, beneficioId });

  // Se já existe um código válido para este benefício, devolve o mesmo (evita gerar vários)
  const pendente = await prisma.resgate.findFirst({
    where: { usuarioId, beneficioId, status: 'GERADO' },
    include: includeResgate,
  });
  if (pendente) return { resgate: serializarResgate(pendente), reaproveitado: true };

  const agora = new Date();
  const resultado = verificarElegibilidade({
    agora,
    situacaoAcademica: usuario.registroAcademico?.situacao ?? null,
    possuiAssinaturaAtiva: Boolean(await obterAssinaturaAtual(usuarioId)),
    beneficio: { ...beneficio, estabelecimentoAtivo: beneficio.estabelecimento.ativo },
    usosDoUsuario: await contarUsos(usuarioId, beneficioId),
  });
  if (!resultado.permitido) throw new AppError(resultado.motivo, 403, resultado.codigo);

  for (let tentativa = 0; tentativa < 5; tentativa++) {
    try {
      const resgate = await prisma.resgate.create({
        data: { codigo: gerarCodigoResgate(), usuarioId, beneficioId, geradoEm: agora, expiraEm: calcularExpiracao(agora) },
        include: includeResgate,
      });
      return { resgate: serializarResgate(resgate), reaproveitado: false };
    } catch (e) {
      const colisao = e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002';
      if (!colisao) throw e;
    }
  }
  throw new AppError('Não foi possível gerar o código. Tente novamente.', 500);
}

export async function listarDoUsuario(usuarioId: number) {
  await expirarCodigos({ usuarioId });
  const lista = await prisma.resgate.findMany({ where: { usuarioId }, include: includeResgate, orderBy: { geradoEm: 'desc' } });
  return lista.map(serializarResgate);
}

/** Simula o estabelecimento confirmando o uso do código apresentado pelo aluno. */
export async function validarCodigo(codigoInformado: string) {
  const codigo = codigoInformado.trim().toUpperCase();
  await expirarCodigos({ codigo });
  const resgate = await prisma.resgate.findUnique({
    where: { codigo },
    include: { ...includeResgate, usuario: { include: { registroAcademico: true } } },
  });
  if (!resgate) throw new AppError('Código não encontrado.', 404, 'CODIGO_INEXISTENTE');
  if (resgate.status === 'UTILIZADO') {
    throw new AppError(`Este código já foi utilizado em ${resgate.utilizadoEm?.toLocaleString('pt-BR')}.`, 409, 'CODIGO_UTILIZADO');
  }
  if (resgate.status === 'EXPIRADO') throw new AppError('Este código expirou.', 410, 'CODIGO_EXPIRADO');

  const atualizado = await prisma.resgate.update({
    where: { id: resgate.id },
    data: { status: 'UTILIZADO', utilizadoEm: new Date() },
    include: includeResgate,
  });
  return {
    ...serializarResgate(atualizado),
    aluno: { nome: resgate.usuario.nome, ra: resgate.usuario.registroAcademico?.ra ?? null },
  };
}
