import { Link } from 'react-router-dom';
import { Clock, Crown, MapPin } from 'lucide-react';
import type { Beneficio } from '../api/types';
import { formatarDesconto, textoValidade } from '../utils/formatos';
import { CategoriaIcone, tomCategoria } from './CategoriaIcone';
import { BotaoFavorito } from './BotaoFavorito';

interface Props {
  beneficio: Beneficio;
  onFavoritoAlterado?: (id: number, favorito: boolean) => void;
}

export function BeneficioCard({ beneficio: b, onFavoritoAlterado }: Props) {
  const tom = tomCategoria(b.categoria.slug);
  return (
    <article className="card-beneficio">
      <Link to={`/beneficios/${b.id}`} className="card-beneficio__link">
        <div className={`card-beneficio__topo tom-${tom}`}>
          <CategoriaIcone slug={b.categoria.slug} className="card-beneficio__icone-fundo" size={96} strokeWidth={1.25} />
          <span className="selo-desconto">{formatarDesconto(b)}</span>
          {b.exclusivoAssinante && (
            <span className="tag-exclusivo">
              <Crown size={14} aria-hidden /> Assinantes
            </span>
          )}
        </div>
        <div className="card-beneficio__corpo">
          <span className="card-beneficio__parceiro">
            <CategoriaIcone slug={b.categoria.slug} size={14} /> {b.estabelecimento.nome}
          </span>
          <h3 className="card-beneficio__titulo">{b.titulo}</h3>
          <div className="card-beneficio__meta">
            <span>
              <MapPin size={14} aria-hidden /> {b.estabelecimento.bairro}
            </span>
            <span>
              <Clock size={14} aria-hidden /> {textoValidade(b)}
            </span>
          </div>
        </div>
      </Link>
      <BotaoFavorito beneficioId={b.id} favorito={b.favorito} onAlterar={(f) => onFavoritoAlterado?.(b.id, f)} />
    </article>
  );
}
