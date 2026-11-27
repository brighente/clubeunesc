import type { ReactNode } from 'react';
import { AlertTriangle, SearchX } from 'lucide-react';

export function Carregando({ texto = 'Carregando...' }: { texto?: string }) {
  return (
    <div className="estado" role="status">
      <span className="spinner" aria-hidden />
      <p>{texto}</p>
    </div>
  );
}

export function Vazio({ titulo, children, icone }: { titulo: string; children?: ReactNode; icone?: ReactNode }) {
  return (
    <div className="estado estado--vazio">
      <div className="estado__icone">{icone ?? <SearchX size={32} />}</div>
      <h3>{titulo}</h3>
      {children}
    </div>
  );
}

export function Erro({ mensagem, onTentar }: { mensagem: string; onTentar?: () => void }) {
  return (
    <div className="estado estado--erro" role="alert">
      <div className="estado__icone">
        <AlertTriangle size={32} />
      </div>
      <h3>Ops! Algo deu errado</h3>
      <p>{mensagem}</p>
      {onTentar && (
        <button className="btn btn--secundario" onClick={onTentar}>
          Tentar novamente
        </button>
      )}
    </div>
  );
}

export function SkeletonCards({ quantidade = 6 }: { quantidade?: number }) {
  return (
    <div className="grade-beneficios" aria-hidden>
      {Array.from({ length: quantidade }, (_, i) => (
        <div key={i} className="card-beneficio card-beneficio--skeleton">
          <div className="skeleton skeleton--topo" />
          <div className="card-beneficio__corpo">
            <div className="skeleton skeleton--linha curta" />
            <div className="skeleton skeleton--linha" />
            <div className="skeleton skeleton--linha media" />
          </div>
        </div>
      ))}
    </div>
  );
}
