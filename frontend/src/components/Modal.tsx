import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  aberto: boolean;
  titulo: string;
  onFechar: () => void;
  children: ReactNode;
  largura?: 'pequena' | 'media' | 'grande';
  rodape?: ReactNode;
}

export function Modal({ aberto, titulo, onFechar, children, largura = 'media', rodape }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (aberto && !dialog.open) dialog.showModal();
    if (!aberto && dialog.open) dialog.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      className={`modal modal--${largura}`}
      onCancel={(e) => {
        e.preventDefault();
        onFechar();
      }}
      onClick={(e) => e.target === ref.current && onFechar()}
      aria-labelledby="modal-titulo"
    >
      {aberto && (
        <div className="modal__conteudo">
          <header className="modal__cabecalho">
            <h2 id="modal-titulo">{titulo}</h2>
            <button className="btn-icone" onClick={onFechar} aria-label="Fechar">
              <X size={20} />
            </button>
          </header>
          <div className="modal__corpo">{children}</div>
          {rodape && <footer className="modal__rodape">{rodape}</footer>}
        </div>
      )}
    </dialog>
  );
}
