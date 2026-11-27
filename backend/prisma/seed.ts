/**
 * Seed do Clube UNESC — popula o banco com dados FICTÍCIOS (RNF04).
 * A tabela registros_academicos simula a base de alunos da UNESC.
 *
 * Executar: npm run db:seed   (ou npm run db:reset para recriar tudo)
 */
import { PrismaClient, type SituacaoAcademica, type TipoDesconto } from '@prisma/client';
import { fakerPT_BR as faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';
import { gerarCpf } from '../src/utils/documentos.js';

const prisma = new PrismaClient();
faker.seed(2026);

const DIA = 86_400_000;
const agora = new Date();
const emDias = (dias: number) => new Date(agora.getTime() + dias * DIA);

const CURSOS = [
  'Engenharia de Software', 'Ciência da Computação', 'Direito', 'Medicina', 'Psicologia', 'Administração',
  'Enfermagem', 'Arquitetura e Urbanismo', 'Engenharia Civil', 'Odontologia', 'Nutrição', 'Educação Física',
  'Design', 'Ciências Contábeis', 'Fisioterapia', 'Farmácia',
];

const CATEGORIAS = [
  { slug: 'alimentacao', nome: 'Alimentação', descricao: 'Cafés, restaurantes, lanches e delivery.' },
  { slug: 'academias-saude', nome: 'Academias e Saúde', descricao: 'Academias, estúdios, farmácias e bem-estar.' },
  { slug: 'transporte', nome: 'Transporte', descricao: 'Mobilidade, bikes e caronas.' },
  { slug: 'educacao', nome: 'Educação e Cursos', descricao: 'Idiomas, livrarias e cursos livres.' },
  { slug: 'lazer-cultura', nome: 'Lazer e Cultura', descricao: 'Cinema, eventos e entretenimento.' },
  { slug: 'servicos', nome: 'Serviços', descricao: 'Gráficas, barbearias, lavanderias e mais.' },
  { slug: 'lojas-tecnologia', nome: 'Lojas e Tecnologia', descricao: 'Papelarias, acessórios e assistência técnica.' },
] as const;

type SlugCategoria = (typeof CATEGORIAS)[number]['slug'];

interface SeedBeneficio {
  titulo: string;
  descricao: string;
  tipo: TipoDesconto;
  valor?: number;
  condicoes: string;
  validadeDias?: number;
  destaque?: boolean;
  exclusivo?: boolean;
  limite?: number;
  ativo?: boolean;
}

interface SeedEstabelecimento {
  nome: string;
  categoria: SlugCategoria;
  descricao: string;
  endereco: string;
  bairro: string;
  instagram: string;
  site?: string;
  beneficios: SeedBeneficio[];
}

const ESTABELECIMENTOS: SeedEstabelecimento[] = [
  {
    nome: 'Café Campus',
    categoria: 'alimentacao',
    descricao: 'Cafeteria ao lado do campus com cafés especiais, salgados assados e espaço para estudar.',
    endereco: 'Av. Universitária, 1250',
    bairro: 'Universitário',
    instagram: '@cafecampus.cri',
    beneficios: [
      { titulo: '15% off em qualquer café', descricao: 'Desconto em todos os cafés do cardápio, quentes ou gelados.', tipo: 'PERCENTUAL', valor: 15, condicoes: 'Válido de segunda a sexta. Não cumulativo com outras promoções.', destaque: true },
      { titulo: 'Combo estudo: café + pão de queijo por R$ 9,90', descricao: 'Café coado de 200 ml acompanhado de 3 pães de queijo.', tipo: 'VALOR', valor: 4, condicoes: 'Limite de 1 combo por dia. Consumo no local.', exclusivo: true, limite: 20 },
    ],
  },
  {
    nome: 'Pizzaria Forno da Vila',
    categoria: 'alimentacao',
    descricao: 'Pizzas artesanais em forno a lenha, com opções vegetarianas e rodízio às sextas.',
    endereco: 'Rua Henrique Lage, 480',
    bairro: 'Centro',
    instagram: '@fornodavila',
    beneficios: [
      { titulo: '20% no rodízio de sexta', descricao: 'Desconto no rodízio de pizzas para estudantes às sextas-feiras.', tipo: 'PERCENTUAL', valor: 20, condicoes: 'Apenas às sextas, após as 19h. Bebidas não inclusas.', destaque: true, exclusivo: true, limite: 4 },
      { titulo: 'Refrigerante 2L grátis no delivery', descricao: 'Ganhe um refrigerante de 2 litros em pedidos de pizza grande.', tipo: 'BRINDE', condicoes: 'Pedido mínimo de R$ 60,00 pelo telefone.', validadeDias: 45 },
    ],
  },
  {
    nome: 'Brasa & Pão Hamburgueria',
    categoria: 'alimentacao',
    descricao: 'Hambúrgueres smash, batatas rústicas e milk-shakes.',
    endereco: 'Rua Coronel Pedro Benedet, 912',
    bairro: 'Centro',
    instagram: '@brasaepao',
    beneficios: [
      { titulo: 'R$ 8 off no combo smash', descricao: 'Desconto no combo com hambúrguer smash duplo, batata e bebida.', tipo: 'VALOR', valor: 8, condicoes: 'Válido para consumo no local ou retirada.', exclusivo: true },
      { titulo: 'Batata rústica grátis às terças', descricao: 'Na compra de qualquer hambúrguer, a porção individual de batata é por nossa conta.', tipo: 'BRINDE', condicoes: 'Somente às terças-feiras.', validadeDias: 6 },
    ],
  },
  {
    nome: 'Açaí da Praça',
    categoria: 'alimentacao',
    descricao: 'Açaí e sorvetes com mais de 30 complementos.',
    endereco: 'Praça Nereu Ramos, 35',
    bairro: 'Centro',
    instagram: '@acaidapraca',
    beneficios: [
      { titulo: '10% em qualquer açaí', descricao: 'Desconto em copos e tigelas de açaí de qualquer tamanho.', tipo: 'PERCENTUAL', valor: 10, condicoes: 'Apresente o código no caixa.' },
      { titulo: 'Promoção de inverno encerrada', descricao: 'Benefício expirado mantido para demonstrar a regra de validade.', tipo: 'PERCENTUAL', valor: 30, condicoes: 'Encerrado.', validadeDias: -10 },
    ],
  },
  {
    nome: 'Academia Movimento Fit',
    categoria: 'academias-saude',
    descricao: 'Musculação, funcional e aulas coletivas com horários estendidos para universitários.',
    endereco: 'Rua Desembargador Pedro Silva, 2100',
    bairro: 'Pio Corrêa',
    instagram: '@movimentofit',
    site: 'movimentofit.exemplo.com',
    beneficios: [
      { titulo: '30% na mensalidade', descricao: 'Mensalidade com desconto para estudantes, sem taxa de matrícula.', tipo: 'PERCENTUAL', valor: 30, condicoes: 'Plano mensal. Necessário comprovar vínculo na primeira visita.', destaque: true, exclusivo: true, limite: 1 },
      { titulo: 'Aula experimental grátis', descricao: 'Experimente uma aula de funcional ou spinning sem custo.', tipo: 'BRINDE', condicoes: 'Agendamento prévio pelo WhatsApp.', limite: 1 },
    ],
  },
  {
    nome: 'Studio Equilíbrio Pilates',
    categoria: 'academias-saude',
    descricao: 'Pilates em aparelhos e solo com turmas reduzidas.',
    endereco: 'Rua São José, 77',
    bairro: 'Michel',
    instagram: '@studioequilibrio',
    beneficios: [
      { titulo: '25% no pacote de 8 aulas', descricao: 'Pacote mensal com duas aulas por semana.', tipo: 'PERCENTUAL', valor: 25, condicoes: 'Sujeito à disponibilidade de horários.', exclusivo: true },
    ],
  },
  {
    nome: 'Farmácia Vida+',
    categoria: 'academias-saude',
    descricao: 'Medicamentos, dermocosméticos e aferição de pressão gratuita.',
    endereco: 'Av. Centenário, 3300',
    bairro: 'Santa Bárbara',
    instagram: '@farmaciavidamais',
    beneficios: [
      { titulo: '12% em dermocosméticos', descricao: 'Desconto em protetores solares, hidratantes e linha de cuidados.', tipo: 'PERCENTUAL', valor: 12, condicoes: 'Não válido para medicamentos controlados.' },
    ],
  },
  {
    nome: 'Bike & Go Criciúma',
    categoria: 'transporte',
    descricao: 'Aluguel de bicicletas e patinetes com estações próximas ao campus.',
    endereco: 'Av. Universitária, 900',
    bairro: 'Universitário',
    instagram: '@bikeandgo.cri',
    beneficios: [
      { titulo: '40% no plano mensal de bike', descricao: 'Uso ilimitado de bicicletas por até 45 minutos por viagem.', tipo: 'PERCENTUAL', valor: 40, condicoes: 'Ativação pelo app após apresentar o código.', destaque: true, exclusivo: true, limite: 1 },
      { titulo: 'Primeira viagem grátis', descricao: 'Sua primeira viagem de até 30 minutos não é cobrada.', tipo: 'BRINDE', condicoes: 'Válido apenas para novos usuários.', limite: 1 },
    ],
  },
  {
    nome: 'VaiJunto Caronas',
    categoria: 'transporte',
    descricao: 'Plataforma de caronas solidárias entre estudantes da região carbonífera.',
    endereco: 'Rua Marechal Deodoro, 150 (escritório)',
    bairro: 'Centro',
    instagram: '@vaijunto.app',
    beneficios: [
      { titulo: 'R$ 5 off nas 3 primeiras caronas', descricao: 'Crédito aplicado automaticamente após validar o código.', tipo: 'VALOR', valor: 5, condicoes: 'Rotas com origem ou destino na UNESC.', limite: 3 },
    ],
  },
  {
    nome: 'Global English Idiomas',
    categoria: 'educacao',
    descricao: 'Cursos de inglês e espanhol com foco em conversação e preparatórios para proficiência.',
    endereco: 'Rua Cônego Aníbal Maria di Francia, 410',
    bairro: 'Comerciário',
    instagram: '@globalenglish.cri',
    beneficios: [
      { titulo: '35% no semestre de inglês', descricao: 'Desconto nas mensalidades do semestre em qualquer nível.', tipo: 'PERCENTUAL', valor: 35, condicoes: 'Matrícula até o início das turmas. Material didático à parte.', destaque: true, exclusivo: true, limite: 1, validadeDias: 60 },
      { titulo: 'Teste de nivelamento gratuito', descricao: 'Descubra seu nível com uma avaliação oral e escrita.', tipo: 'BRINDE', condicoes: 'Agendamento prévio.', limite: 1 },
    ],
  },
  {
    nome: 'Livraria Página Aberta',
    categoria: 'educacao',
    descricao: 'Livros técnicos, literatura e sebo com títulos usados.',
    endereco: 'Rua Seis de Janeiro, 220',
    bairro: 'Centro',
    instagram: '@paginaaberta',
    beneficios: [
      { titulo: '15% em livros técnicos', descricao: 'Desconto em livros acadêmicos de todas as áreas.', tipo: 'PERCENTUAL', valor: 15, condicoes: 'Não cumulativo. Exceto lançamentos do mês.' },
      { titulo: '25% no sebo', descricao: 'Desconto adicional em livros usados.', tipo: 'PERCENTUAL', valor: 25, condicoes: 'Válido em todo o acervo do sebo.', exclusivo: true },
    ],
  },
  {
    nome: 'Cine Arte Criciúma',
    categoria: 'lazer-cultura',
    descricao: 'Cinema de rua com filmes nacionais, clássicos e mostras temáticas.',
    endereco: 'Rua Lauro Müller, 60',
    bairro: 'Centro',
    instagram: '@cinearte.cri',
    beneficios: [
      { titulo: 'Ingresso a R$ 12 às quartas', descricao: 'Preço especial para estudantes em todas as sessões de quarta-feira.', tipo: 'VALOR', valor: 10, condicoes: 'Sujeito à lotação da sala.', destaque: true },
      { titulo: 'Pipoca média grátis', descricao: 'Na compra de dois ingressos inteiros, ganhe uma pipoca média.', tipo: 'BRINDE', condicoes: 'Uma pipoca por resgate.', exclusivo: true, limite: 2 },
    ],
  },
  {
    nome: 'Enigma Escape Room',
    categoria: 'lazer-cultura',
    descricao: 'Salas de fuga temáticas para grupos de 2 a 6 pessoas.',
    endereco: 'Rua Joaquim Nabuco, 515',
    bairro: 'Próspera',
    instagram: '@enigmaescape',
    beneficios: [
      { titulo: '20% para grupos universitários', descricao: 'Desconto no valor total da sala para grupos com pelo menos 2 estudantes.', tipo: 'PERCENTUAL', valor: 20, condicoes: 'Reserva antecipada. De domingo a quinta.', validadeDias: 30 },
    ],
  },
  {
    nome: 'Gráfica Expressa Campus',
    categoria: 'servicos',
    descricao: 'Impressões, encadernações, banners e plotagens para trabalhos acadêmicos.',
    endereco: 'Av. Universitária, 1105 (Bloco Comercial)',
    bairro: 'Universitário',
    instagram: '@graficaexpressa',
    beneficios: [
      { titulo: '20% em impressões e encadernações', descricao: 'Desconto em impressões P&B e coloridas e encadernação em espiral.', tipo: 'PERCENTUAL', valor: 20, condicoes: 'Válido para trabalhos acadêmicos.', destaque: true },
      { titulo: 'Encadernação de TCC grátis', descricao: 'Encadernação em capa dura gratuita na impressão do seu TCC.', tipo: 'BRINDE', condicoes: 'Impressão do TCC completo na gráfica.', exclusivo: true, limite: 1 },
    ],
  },
  {
    nome: 'Barbearia Navalha de Ouro',
    categoria: 'servicos',
    descricao: 'Corte, barba e sobrancelha com agendamento online.',
    endereco: 'Rua General Osvaldo Pinto da Veiga, 88',
    bairro: 'Centro',
    instagram: '@navalhadeouro',
    beneficios: [
      { titulo: 'R$ 10 off no corte + barba', descricao: 'Desconto no combo corte e barba.', tipo: 'VALOR', valor: 10, condicoes: 'De segunda a quarta-feira.', exclusivo: true },
    ],
  },
  {
    nome: 'Lavanderia Bolha Limpa',
    categoria: 'servicos',
    descricao: 'Lavanderia self-service e por peso, ideal para quem mora em república.',
    endereco: 'Rua Pascoal Meller, 333',
    bairro: 'Universitário',
    instagram: '@bolhalimpa',
    beneficios: [
      { titulo: '1 ciclo de secagem grátis', descricao: 'Na lavagem de um cesto, a secagem é por nossa conta.', tipo: 'BRINDE', condicoes: 'Máquinas self-service.', limite: 4 },
      { titulo: 'Lavagem por peso (inativo)', descricao: 'Benefício desativado pelo administrador para fins de demonstração.', tipo: 'PERCENTUAL', valor: 15, condicoes: 'Desativado.', ativo: false },
    ],
  },
  {
    nome: 'TechPoint Assistência',
    categoria: 'lojas-tecnologia',
    descricao: 'Assistência técnica de notebooks e celulares, acessórios e periféricos.',
    endereco: 'Rua Anita Garibaldi, 1020',
    bairro: 'Centro',
    instagram: '@techpoint.cri',
    beneficios: [
      { titulo: '15% em acessórios', descricao: 'Fones, mouses, teclados, cabos e capas com desconto.', tipo: 'PERCENTUAL', valor: 15, condicoes: 'Exceto produtos em promoção.' },
      { titulo: 'Diagnóstico de notebook grátis', descricao: 'Avaliação técnica do seu notebook sem custo.', tipo: 'BRINDE', condicoes: 'Prazo de diagnóstico de até 48h.', exclusivo: true, limite: 2 },
    ],
  },
  {
    nome: 'Papelaria Traço Fino',
    categoria: 'lojas-tecnologia',
    descricao: 'Materiais escolares, de desenho técnico e artes.',
    endereco: 'Rua Padre Pedro Baron, 45',
    bairro: 'Universitário',
    instagram: '@tracofino',
    beneficios: [
      { titulo: '10% em todo material', descricao: 'Desconto em toda a loja para estudantes.', tipo: 'PERCENTUAL', valor: 10, condicoes: 'Não cumulativo.' },
    ],
  },
];

/** Usuários de demonstração (senha padrão: senha123). */
const DEMO = [
  { ra: '123456', nome: 'Maria Eduarda Silva', curso: 'Engenharia de Software', fase: 6, situacao: 'ATIVO', conta: true, assinatura: 'SEMESTRAL' },
  { ra: '234567', nome: 'Lucas Pereira Rocha', curso: 'Ciência da Computação', fase: 3, situacao: 'ATIVO', conta: true, assinatura: null },
  { ra: '345678', nome: 'Bruna Costa Machado', curso: 'Direito', fase: 5, situacao: 'TRANCADO', conta: true, assinatura: null },
  { ra: '456789', nome: 'Gabriel Martins Souza', curso: 'Administração', fase: 2, situacao: 'ATIVO', conta: false, assinatura: null, cpf: '52998224725' },
  { ra: '567890', nome: 'Juliana Alves Pires', curso: 'Psicologia', fase: 10, situacao: 'FORMADO', conta: false, assinatura: null },
] as const;

async function limpar() {
  await prisma.resgate.deleteMany();
  await prisma.favorito.deleteMany();
  await prisma.assinatura.deleteMany();
  await prisma.beneficio.deleteMany();
  await prisma.estabelecimento.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.registroAcademico.deleteMany();
}

const aleatorio = () => faker.number.float({ min: 0, max: 0.9999 });

async function main() {
  console.log('🧹 Limpando dados...');
  await limpar();

  const senhaHash = await bcrypt.hash('senha123', 10);

  /* ---------- Base acadêmica simulada ---------- */
  console.log('🎓 Criando base acadêmica simulada...');
  const rasUsados = new Set<string>(DEMO.map((d) => d.ra));
  const cpfsUsados = new Set<string>();
  const novoCpf = (fixo?: string) => {
    let cpf = fixo ?? gerarCpf(aleatorio);
    while (cpfsUsados.has(cpf)) cpf = gerarCpf(aleatorio);
    cpfsUsados.add(cpf);
    return cpf;
  };

  const demoRegistros = [];
  for (const d of DEMO) {
    demoRegistros.push(
      await prisma.registroAcademico.create({
        data: {
          ra: d.ra,
          cpf: novoCpf('cpf' in d ? d.cpf : undefined),
          nome: d.nome,
          emailInstitucional: `${d.ra}@unesc.net`,
          curso: d.curso,
          fase: d.fase,
          situacao: d.situacao,
        },
      }),
    );
  }

  const outrosRegistros = [];
  for (let i = 0; i < 60; i++) {
    let ra = String(faker.number.int({ min: 100000, max: 999999 }));
    while (rasUsados.has(ra)) ra = String(faker.number.int({ min: 100000, max: 999999 }));
    rasUsados.add(ra);
    const situacao: SituacaoAcademica = faker.helpers.weightedArrayElement([
      { weight: 8, value: 'ATIVO' },
      { weight: 1, value: 'TRANCADO' },
      { weight: 1, value: 'FORMADO' },
    ]);
    outrosRegistros.push(
      await prisma.registroAcademico.create({
        data: {
          ra,
          cpf: novoCpf(),
          nome: faker.person.fullName(),
          emailInstitucional: `${ra}@unesc.net`,
          curso: faker.helpers.arrayElement(CURSOS),
          fase: faker.number.int({ min: 1, max: 10 }),
          situacao,
        },
      }),
    );
  }

  /* ---------- Usuários ---------- */
  console.log('👤 Criando usuários...');
  await prisma.usuario.create({
    data: { nome: 'Administrador do Clube', email: 'admin@clubeunesc.com.br', senhaHash: await bcrypt.hash('admin123', 10), papel: 'ADMIN' },
  });

  const alunos = [];
  for (const [i, d] of DEMO.entries()) {
    if (!d.conta) continue;
    const registro = demoRegistros[i];
    const usuario = await prisma.usuario.create({
      data: { nome: d.nome, email: registro.emailInstitucional, senhaHash, registroAcademicoId: registro.id },
    });
    if (d.assinatura) {
      await prisma.assinatura.create({
        data: { usuarioId: usuario.id, plano: d.assinatura, valor: 49.9, inicio: emDias(-40), fim: emDias(140) },
      });
    }
    alunos.push(usuario);
  }

  // Parte dos alunos ativos da base já possui conta (com e sem assinatura)
  const comConta = outrosRegistros.filter((r) => r.situacao === 'ATIVO').slice(0, 18);
  for (const [i, registro] of comConta.entries()) {
    const usuario = await prisma.usuario.create({
      data: {
        nome: registro.nome,
        email: registro.emailInstitucional,
        senhaHash,
        registroAcademicoId: registro.id,
        criadoEm: emDias(-faker.number.int({ min: 5, max: 120 })),
      },
    });
    if (i % 2 === 0) {
      const mensal = i % 4 === 0;
      await prisma.assinatura.create({
        data: {
          usuarioId: usuario.id,
          plano: mensal ? 'MENSAL' : 'SEMESTRAL',
          valor: mensal ? 9.9 : 49.9,
          inicio: emDias(-10),
          fim: emDias(mensal ? 20 : 170),
        },
      });
    } else if (i % 3 === 0) {
      // Assinatura antiga já vencida (histórico)
      await prisma.assinatura.create({
        data: { usuarioId: usuario.id, plano: 'MENSAL', valor: 9.9, status: 'INATIVA', inicio: emDias(-70), fim: emDias(-40) },
      });
    }
    alunos.push(usuario);
  }

  /* ---------- Categorias, estabelecimentos e benefícios ---------- */
  console.log('🏪 Criando categorias, parceiros e benefícios...');
  const categorias = new Map<string, number>();
  for (const c of CATEGORIAS) {
    const criada = await prisma.categoria.create({ data: c });
    categorias.set(c.slug, criada.id);
  }

  const beneficiosIds: number[] = [];
  for (const [i, e] of ESTABELECIMENTOS.entries()) {
    const categoriaId = categorias.get(e.categoria)!;
    const telefone = `(48) 3${faker.string.numeric(3)}-${faker.string.numeric(4)}`;
    const estabelecimento = await prisma.estabelecimento.create({
      data: {
        nome: e.nome,
        descricao: e.descricao,
        endereco: e.endereco,
        bairro: e.bairro,
        telefone,
        whatsapp: `(48) 9${faker.string.numeric(4)}-${faker.string.numeric(4)}`,
        instagram: e.instagram,
        site: e.site ?? null,
        categoriaId,
        criadoEm: emDias(-90 + i),
      },
    });
    for (const [j, b] of e.beneficios.entries()) {
      const criado = await prisma.beneficio.create({
        data: {
          titulo: b.titulo,
          descricao: b.descricao,
          tipoDesconto: b.tipo,
          valorDesconto: b.valor ?? null,
          condicoes: b.condicoes,
          validoAte: b.validadeDias === undefined ? null : emDias(b.validadeDias),
          destaque: b.destaque ?? false,
          exclusivoAssinante: b.exclusivo ?? false,
          limitePorUsuario: b.limite ?? null,
          ativo: b.ativo ?? true,
          estabelecimentoId: estabelecimento.id,
          categoriaId,
          criadoEm: emDias(-80 + i * 4 + j),
        },
      });
      if (criado.ativo && (b.validadeDias === undefined || b.validadeDias > 0)) beneficiosIds.push(criado.id);
    }
  }

  /* ---------- Histórico de resgates e favoritos ---------- */
  console.log('🎟️  Gerando histórico de resgates e favoritos...');
  const codigos = new Set<string>();
  const novoCodigo = () => {
    let c = `CU-${faker.string.alphanumeric({ length: 6, casing: 'upper', exclude: ['0', 'O', '1', 'I', 'L'] })}`;
    while (codigos.has(c)) c = `CU-${faker.string.alphanumeric({ length: 6, casing: 'upper', exclude: ['0', 'O', '1', 'I', 'L'] })}`;
    codigos.add(c);
    return c;
  };

  const beneficiosLivres = await prisma.beneficio.findMany({
    where: { id: { in: beneficiosIds }, exclusivoAssinante: false, limitePorUsuario: null },
    select: { id: true },
  });
  for (const aluno of alunos.slice(3)) {
    for (const b of faker.helpers.arrayElements(beneficiosLivres, { min: 0, max: 4 })) {
      const geradoEm = emDias(-faker.number.int({ min: 1, max: 60 }));
      const utilizado = faker.datatype.boolean({ probability: 0.75 });
      await prisma.resgate.create({
        data: {
          codigo: novoCodigo(),
          usuarioId: aluno.id,
          beneficioId: b.id,
          geradoEm,
          expiraEm: new Date(geradoEm.getTime() + 15 * 60_000),
          status: utilizado ? 'UTILIZADO' : 'EXPIRADO',
          utilizadoEm: utilizado ? new Date(geradoEm.getTime() + 5 * 60_000) : null,
        },
      });
    }
    for (const id of faker.helpers.arrayElements(beneficiosIds, { min: 0, max: 3 })) {
      await prisma.favorito.create({ data: { usuarioId: aluno.id, beneficioId: id } }).catch(() => undefined);
    }
  }

  // Favoritos da aluna demo
  const maria = alunos[0];
  for (const id of beneficiosIds.slice(0, 3)) await prisma.favorito.create({ data: { usuarioId: maria.id, beneficioId: id } });

  const total = {
    registros: await prisma.registroAcademico.count(),
    usuarios: await prisma.usuario.count(),
    estabelecimentos: await prisma.estabelecimento.count(),
    beneficios: await prisma.beneficio.count(),
    resgates: await prisma.resgate.count(),
  };
  console.log('✅ Seed concluído:', total);
  console.log(`
  Contas de demonstração (senha: senha123)
  ─────────────────────────────────────────────────────────────
  Admin ............ admin@clubeunesc.com.br  (senha: admin123)
  RA 123456 ........ Maria  — matrícula ativa, ASSINANTE
  RA 234567 ........ Lucas  — matrícula ativa, sem assinatura
  RA 345678 ........ Bruna  — matrícula TRANCADA
  Para testar o cadastro: RA 456789 / CPF 529.982.247-25
  `);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
