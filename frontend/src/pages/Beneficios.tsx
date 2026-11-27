import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Crown, Search, Star, X } from 'lucide-react';
import { api } from '../api/client';
import type { Beneficio, Categoria } from '../api/types';
import { useApi, useDebounce } from '../utils/useApi';
import { BeneficioCard } from '../components/BeneficioCard';
import { CategoriaIcone } from '../components/CategoriaIcone';
import { Erro, SkeletonCards, Vazio } from '../components/Estados';

export function Beneficios() {
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState(params.get('busca') ?? '');
  const buscaDebounced = useDebounce(busca);

  const categoria = params.get('categoria') ?? '';
  const ordenar = params.get('ordenar') ?? 'recentes';
  const destaque = params.get('destaque') === 'true';
  const exclusivo = params.get('exclusivo') === 'true';

  const atualizar = (chave: string, valor: string | null) => {
    const novos = new URLSearchParams(params);
    if (valor) novos.set(chave, valor);
    else novos.delete(chave);
    setParams(novos, { replace: true });
  };

  useEffect(() => {
    if ((params.get('busca') ?? '') !== buscaDebounced) atualizar('busca', buscaDebounced.trim() || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buscaDebounced]);

  const categorias = useApi(() => api.get<Categoria[]>('/categorias'), []);
  const { dados, setDados, erro, carregando, recarregar } = useApi(
    () =>
      api.get<Beneficio[]>('/beneficios', {
        busca: params.get('busca'),
        categoria,
        ordenar,
        destaque: destaque || undefined,
        exclusivo: exclusivo || undefined,
      }),
    [params.toString()],
  );

  const categoriaAtual = categorias.dados?.find((c) => c.slug === categoria);
  const temFiltros = Boolean(params.get('busca') || categoria || destaque || exclusivo);

  return (
    <div className="container pagina">
      <header className="pagina__cabecalho">
        <h1>{categoriaAtual ? categoriaAtual.nome : 'Todos os benefícios'}</h1>
        <p>{categoriaAtual?.descricao ?? 'Encontre descontos e vantagens nos parceiros do Clube UNESC.'}</p>
      </header>

      <div className="filtros">
        <label className="campo-busca">
          <Search size={20} aria-hidden />
          <input
            type="search"
            placeholder="Buscar por nome, estabelecimento ou produto"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            aria-label="Buscar benefícios"
          />
          {busca && (
            <button className="btn-icone" onClick={() => setBusca('')} aria-label="Limpar busca">
              <X size={18} />
            </button>
          )}
        </label>

        <div className="chips" role="group" aria-label="Filtrar por categoria">
          <button className={`chip ${!categoria ? 'is-ativo' : ''}`} onClick={() => atualizar('categoria', null)}>
            Todas
          </button>
          {categorias.dados?.map((c) => (
            <button
              key={c.id}
              className={`chip ${categoria === c.slug ? 'is-ativo' : ''}`}
              onClick={() => atualizar('categoria', categoria === c.slug ? null : c.slug)}
              aria-pressed={categoria === c.slug}
            >
              <CategoriaIcone slug={c.slug} size={16} /> {c.nome}
            </button>
          ))}
        </div>

        <div className="filtros__linha">
          <div className="chips">
            <button className={`chip chip--pequeno ${destaque ? 'is-ativo' : ''}`} onClick={() => atualizar('destaque', destaque ? null : 'true')} aria-pressed={destaque}>
              <Star size={14} /> Em destaque
            </button>
            <button className={`chip chip--pequeno ${exclusivo ? 'is-ativo' : ''}`} onClick={() => atualizar('exclusivo', exclusivo ? null : 'true')} aria-pressed={exclusivo}>
              <Crown size={14} /> Exclusivos para assinantes
            </button>
          </div>
          <label className="ordenar">
            Ordenar por
            <select value={ordenar} onChange={(e) => atualizar('ordenar', e.target.value)}>
              <option value="recentes">Mais recentes</option>
              <option value="populares">Mais resgatados</option>
              <option value="validade">Acabando antes</option>
              <option value="az">Nome (A–Z)</option>
            </select>
          </label>
        </div>
      </div>

      {carregando ? (
        <SkeletonCards />
      ) : erro ? (
        <Erro mensagem={erro} onTentar={recarregar} />
      ) : dados!.length === 0 ? (
        <Vazio titulo="Nenhum benefício encontrado">
          <p>Tente buscar por outro termo ou remover os filtros.</p>
          {temFiltros && (
            <button
              className="btn btn--secundario"
              onClick={() => {
                setBusca('');
                setParams({}, { replace: true });
              }}
            >
              Limpar filtros
            </button>
          )}
        </Vazio>
      ) : (
        <>
          <p className="contador-resultados">
            {dados!.length} benefício{dados!.length > 1 ? 's' : ''} encontrado{dados!.length > 1 ? 's' : ''}
          </p>
          <div className="grade-beneficios">
            {dados!.map((b) => (
              <BeneficioCard
                key={b.id}
                beneficio={b}
                onFavoritoAlterado={(id, favorito) => setDados((lista) => lista && lista.map((x) => (x.id === id ? { ...x, favorito } : x)))}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
