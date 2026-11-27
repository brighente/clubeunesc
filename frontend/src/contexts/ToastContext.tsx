import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

type TipoToast = 'sucesso' | 'erro' | 'info';
interface Toast {
  id: number;
  tipo: TipoToast;
  mensagem: string;
}

const ToastContext = createContext<((mensagem: string, tipo?: TipoToast) => void) | null>(null);

const ICONES = { sucesso: CheckCircle2, erro: AlertCircle, info: Info };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remover = (id: number) => setToasts((t) => t.filter((x) => x.id !== id));

  const mostrar = useCallback((mensagem: string, tipo: TipoToast = 'sucesso') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, tipo, mensagem }]);
    setTimeout(() => remover(id), 4500);
  }, []);

  return (
    <ToastContext.Provider value={mostrar}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => {
          const Icone = ICONES[t.tipo];
          return (
            <div key={t.id} className={`toast toast--${t.tipo}`}>
              <Icone size={20} aria-hidden />
              <span>{t.mensagem}</span>
              <button className="toast__fechar" onClick={() => remover(t.id)} aria-label="Fechar aviso">
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast deve ser usado dentro de ToastProvider');
  return ctx;
}
