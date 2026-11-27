import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, AtSign, Globe, MapPin, MessageCircle, Phone, Store } from 'lucide-react';
import { api } from '../api/client';
import type { Beneficio, Categoria, Estabelecimento } from '../api/types';
import { useApi } from '../utils/useApi';
import { CategoriaIcone, tomCategoria } from '../components/CategoriaIcone';
import { BeneficioCard } from '../components/BeneficioCard';
import { Carregando, Erro, Vazio } from '../components/Estados';

export function Parceiros() {
  const [categoria, setCategoria] = useState('');
  const categorias = useApi(() => api.get<Categoria[]>('/categorias'), []);
  const { dados, erro, carregando, recarregar } = useApi(
    () => api.get<Estabelecimento[]>('/estabelecimentos', { categoria }),
    [categoria],
  );

  return (
    <div className="container pagina">
      <header className="pagina__cabecalho">
        <h1>Parceiros</h1>
        <p>Estabelecimentos que oferecem vantagens para estudantes da UNESC.</p>
      </header>
      <div className="chips" role="group" aria-label="Filtrar por categoria">
        <button className={`chip ${!categoria ? 'is-ativo' : ''}`} onClick={() => setCategoria('')}>Todos</button>
        {categorias.dados?.map((c) => (
          <button key={c.id} className={`chip ${categoria === c.slug ? 'is-ativo' : ''}`} onClick={() => setCategoria(c.slug)}>
            <CategoriaIcone slug={c.slug} size={16} /> {c.nome}
          </button>
        ))}
      </div>

      {carregando ? (
        <Carregando />
      ) : erro ? (
        <Erro mensagem={erro} onTentar={recarregar} />
      ) : dados!.length === 0 ? (
        <Vazio titulo="Nenhum parceiro nesta categoria" icone={<Store size={32} />} />
      ) : (
        <div className="grade-parceiros">
          {dados!.map((e) => (
            <Link key={e.id} to={`/parceiros/${e.id}`} className="card-parceiro">
              <span className={`card-parceiro__icone tom-${tomCategoria(e.categoria!.slug)}`}>
                <CategoriaIcone slug={e.categoria!.slug} size={26} />
              </span>
              <div className="card-parceiro__texto">
                <h2>{e.nome}</h2>
                <span className="card-parceiro__categoria">{e.categoria!.nome}</span>
                <p>{e.descricao}</p>
                <span className="card-parceiro__rodape">
                  <span><MapPin size={14} /> {e.bairro}</span>
                  <span className="card-parceiro__total">
                    {e.totalBeneficios} benefício{e.totalBeneficios === 1 ? '' : 's'} <ArrowRight size={14} />
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

type EstabelecimentoDetalhe = Estabelecimento & { categoria: Categoria; beneficios: Beneficio[] };

export function ParceiroDetalhe() {
  const { id } = useParams();
  const { dados: e, erro, carregando, recarregar } = useApi(() => api.get<EstabelecimentoDetalhe>(`/estabelecimentos/${id}`), [id]);

  if (carregando) return <Carregando />;
  if (erro || !e) return <div className="container pagina"><Erro mensagem={erro ?? 'Parceiro não encontrado.'} onTentar={recarregar} /></div>;

  return (
    <div className="container pagina">
      <section className={`perfil-parceiro tom-${tomCategoria(e.categoria.slug)}`}>
        <span className="perfil-parceiro__icone">
          <CategoriaIcone slug={e.categoria.slug} size={40} />
        </span>
        <div>
          <span className="perfil-parceiro__categoria">{e.categoria.nome}</span>
          <h1>{e.nome}</h1>
          <p>{e.descricao}</p>
        </div>
      </section>

      <ul className="contatos-parceiro">
        <li><MapPin size={18} /> <span>{e.endereco} — {e.bairro}, {e.cidade}</span></li>
        {e.telefone && <li><Phone size={18} /> <span>{e.telefone}</span></li>}
        {e.whatsapp && <li><MessageCircle size={18} /> <span>{e.whatsapp}</span></li>}
        {e.instagram && <li><AtSign size={18} /> <span>{e.instagram}</span></li>}
        {e.site && <li><Globe size={18} /> <span>{e.site}</span></li>}
      </ul>
      <p className="nota-ficticia">Contatos fictícios, apenas para demonstração.</p>

      <section className="secao">
        <div className="secao__cabecalho">
          <h2>Benefícios disponíveis</h2>
        </div>
        {e.beneficios.length === 0 ? (
          <Vazio titulo="Nenhum benefício ativo no momento" />
        ) : (
          <div className="grade-beneficios">
            {e.beneficios.map((b) => <BeneficioCard key={b.id} beneficio={b} />)}
          </div>
        )}
      </section>
    </div>
  );
}
