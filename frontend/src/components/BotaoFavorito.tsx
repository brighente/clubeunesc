import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

interface Props {
  beneficioId: number;
  favorito: boolean;
  onAlterar?: (favorito: boolean) => void;
  variante?: 'flutuante' | 'botao';
}

export function BotaoFavorito({ beneficioId, favorito, onAlterar, variante = 'flutuante' }: Props) {
  const { usuario } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [ativo, setAtivo] = useState(favorito);
  const [salvando, setSalvando] = useState(false);

  async function alternar(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!usuario) {
      toast('Entre na sua conta para salvar favoritos.', 'info');
      navigate('/login');
      return;
    }
    const novo = !ativo;
    setAtivo(novo);
    setSalvando(true);
    try {
      if (novo) await api.post(`/favoritos/${beneficioId}`);
      else await api.delete(`/favoritos/${beneficioId}`);
      onAlterar?.(novo);
    } catch (err) {
      setAtivo(!novo);
      toast(err instanceof Error ? err.message : 'Não foi possível atualizar o favorito.', 'erro');
    } finally {
      setSalvando(false);
    }
  }

  const rotulo = ativo ? 'Remover dos favoritos' : 'Adicionar aos favoritos';

  if (variante === 'botao') {
    return (
      <button className={`btn btn--contorno ${ativo ? 'is-favorito' : ''}`} onClick={alternar} disabled={salvando} aria-pressed={ativo}>
        <Heart size={18} fill={ativo ? 'currentColor' : 'none'} aria-hidden />
        {ativo ? 'Favoritado' : 'Favoritar'}
      </button>
    );
  }

  return (
    <button
      className={`favorito-flutuante ${ativo ? 'is-favorito' : ''}`}
      onClick={alternar}
      disabled={salvando}
      aria-label={rotulo}
      aria-pressed={ativo}
      title={rotulo}
    >
      <Heart size={18} fill={ativo ? 'currentColor' : 'none'} />
    </button>
  );
}
