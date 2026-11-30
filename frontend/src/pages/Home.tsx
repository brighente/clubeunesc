import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Crown, Flame, Heart, Search, Sparkles, Star, Store, Ticket, TicketPercent } from 'lucide-react';
import { api } from '../api/client';
import type { Beneficio, Categoria } from '../api/types';
import { useApi } from '../utils/useApi';
import { useAuth } from '../contexts/AuthContext';
import { BeneficioCard } from '../components/BeneficioCard';
import { CategoriaIcone, tomCategoria } from '../components/CategoriaIcone';
import { Erro, SkeletonCards } from '../components/Estados';
import { primeiroNome } from '../utils/formatos';
import { Carteirinha } from '../components/Carteirinha';

function Secao({ titulo, icone, link, children }: { titulo: string; icone: React.ReactNode; link?: string; children: React.ReactNode }) {
  return (
    <section className="secao">
      <div className="secao__cabecalho">
        <h2>
          {icone} {titulo}
        </h2>
        {link && (
          <Link to={link} className="link-seta">
            Ver todos <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function ListaBeneficios({ query }: { query: Record<string, string | number | boolean> }) {
  const { dados, erro, carregando, recarregar } = useApi(() => api.get<Beneficio[]>('/beneficios', query), [JSON.stringify(query)]);
  if (carregando) return <SkeletonCards quantidade={4} />;
  if (erro) return <Erro mensagem={erro} onTentar={recarregar} />;
  return (
    <div className="grade-beneficios">
      {dados!.map((b) => (
        <BeneficioCard key={b.id} beneficio={b} />
      ))}
    </div>
  );
}

export function Home() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [busca, setBusca] = useState('');
  const categorias = useApi(() => api.get<Categoria[]>('/categorias'), []);

  function buscar(e: FormEvent) {
    e.preventDefault();
    navigate(`/beneficios${busca.trim() ? `?busca=${encodeURIComponent(busca.trim())}` : ''}`);
  }

  return (
    <div className={`home ${usuario ? 'home--logado' : ''}`}>
      {usuario && (
        <section className="container painel-aluno so-mobile" aria-labelledby="titulo-carteira">
          <h1 id="titulo-carteira" className="titulo-marca">
            Carteira de estudante
          </h1>
          <Carteirinha usuario={usuario} />
          <nav className="atalhos" aria-label="Atalhos">
            <Link to="/beneficios" className="atalho">
              <TicketPercent aria-hidden /> Descontos
            </Link>
            <Link to="/parceiros" className="atalho">
              <Store aria-hidden /> Parceiros
            </Link>
            <Link to="/meus-resgates" className="atalho">
              <Ticket aria-hidden /> Resgates
            </Link>
            <Link to="/favoritos" className="atalho">
              <Heart aria-hidden /> Favoritos
            </Link>
          </nav>
          <form className="campo-busca busca-mobile" onSubmit={buscar} role="search">
            <Search size={20} aria-hidden />
            <input type="search" placeholder="Buscar benefícios" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar benefícios" />
          </form>
        </section>
      )}

      <section className={`hero ${usuario ? 'so-desktop' : ''}`}>
        <div className="container hero__conteudo">
          <div className="hero__texto">
            <span className="hero__selo">
              <Sparkles size={16} aria-hidden /> Exclusivo para estudantes UNESC
            </span>
            <h1>
              {usuario ? `Olá, ${primeiroNome(usuario.nome)}!` : 'Benefícios para quem estuda.'}
              <span> Economize no dia a dia da faculdade.</span>
            </h1>
            <p>Descontos em alimentação, academias, transporte, cursos e muito mais — tudo em um só lugar.</p>
            <form className="busca-hero" onSubmit={buscar} role="search">
              <Search size={20} aria-hidden />
              <input
                type="search"
                placeholder="Busque por estabelecimento, produto ou categoria"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                aria-label="Buscar benefícios"
              />
              <button type="submit" className="btn btn--destaque">
                Buscar
              </button>
            </form>
          </div>
          <img src="/logo-simbolo.png" alt="" className="hero__simbolo" aria-hidden />
        </div>
      </section>

      <div className="container">
        <section className="secao secao--categorias" aria-labelledby="titulo-categorias">
          <h2 id="titulo-categorias" className="sr-only">
            Categorias
          </h2>
          <div className="categorias">
            {categorias.dados?.map((c) => (
              <Link key={c.id} to={`/beneficios?categoria=${c.slug}`} className={`categoria tom-${tomCategoria(c.slug)}`}>
                <span className="categoria__icone">
                  <CategoriaIcone slug={c.slug} size={24} />
                </span>
                <span className="categoria__nome">{c.nome}</span>
                <span className="categoria__total">{c.totalBeneficios} benefícios</span>
              </Link>
            ))}
          </div>
        </section>

        <Secao titulo="Em destaque" icone={<Star size={22} className="icone-titulo" />} link="/beneficios?destaque=true">
          <ListaBeneficios query={{ destaque: true, limite: 8 }} />
        </Secao>

        {!usuario?.assinatura && (
          <section className="cta-assinatura">
            <div>
              <h2>
                <Crown size={24} aria-hidden /> Seja assinante e desbloqueie benefícios exclusivos
              </h2>
              <p>Planos a partir de R$ 9,90/mês. Descontos maiores em academias, idiomas, mobilidade e mais.</p>
            </div>
            <Link to={usuario ? '/conta' : '/cadastro'} className="btn btn--destaque">
              {usuario ? 'Ver planos' : 'Criar minha conta'}
            </Link>
          </section>
        )}

        <Secao titulo="Mais resgatados" icone={<Flame size={22} className="icone-titulo" />} link="/beneficios?ordenar=populares">
          <ListaBeneficios query={{ ordenar: 'populares', limite: 4 }} />
        </Secao>

        <Secao titulo="Novidades" icone={<Sparkles size={22} className="icone-titulo" />} link="/beneficios?ordenar=recentes">
          <ListaBeneficios query={{ ordenar: 'recentes', limite: 4 }} />
        </Secao>
      </div>
    </div>
  );
}
