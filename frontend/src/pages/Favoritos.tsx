import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { api } from '../api/client';
import type { Beneficio } from '../api/types';
import { useApi } from '../utils/useApi';
import { BeneficioCard } from '../components/BeneficioCard';
import { Erro, SkeletonCards, Vazio } from '../components/Estados';

export function Favoritos() {
  const { dados, setDados, erro, carregando, recarregar } = useApi(() => api.get<Beneficio[]>('/favoritos'), []);

  return (
    <div className="container pagina">
      <header className="pagina__cabecalho">
        <h1>Meus favoritos</h1>
        <p>Benefícios que você salvou para usar depois.</p>
      </header>
      {carregando ? (
        <SkeletonCards quantidade={3} />
      ) : erro ? (
        <Erro mensagem={erro} onTentar={recarregar} />
      ) : dados!.length === 0 ? (
        <Vazio titulo="Você ainda não tem favoritos" icone={<Heart size={32} />}>
          <p>Toque no coração de um benefício para salvá-lo aqui.</p>
          <Link to="/beneficios" className="btn btn--primario">Explorar benefícios</Link>
        </Vazio>
      ) : (
        <div className="grade-beneficios">
          {dados!.map((b) => (
            <BeneficioCard
              key={b.id}
              beneficio={b}
              onFavoritoAlterado={(id, favorito) => !favorito && setDados((l) => l && l.filter((x) => x.id !== id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
