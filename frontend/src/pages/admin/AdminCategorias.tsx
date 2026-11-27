import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import type { Categoria } from '../../api/types';
import { useApi } from '../../utils/useApi';
import { useToast } from '../../contexts/ToastContext';
import { Carregando, Erro } from '../../components/Estados';
import { Modal } from '../../components/Modal';
import { CategoriaIcone, tomCategoria } from '../../components/CategoriaIcone';
import { CabecalhoAdmin } from './AdminLayout';

export function AdminCategorias() {
  const toast = useToast();
  const lista = useApi(() => api.get<Categoria[]>('/admin/categorias'), []);
  const [editando, setEditando] = useState<number | 'novo' | null>(null);
  const [form, setForm] = useState({ nome: '', descricao: '' });
  const [erro, setErro] = useState<string | null>(null);

  function abrir(c?: Categoria) {
    setErro(null);
    setForm({ nome: c?.nome ?? '', descricao: c?.descricao ?? '' });
    setEditando(c ? c.id : 'novo');
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    try {
      if (editando === 'novo') await api.post('/admin/categorias', form);
      else await api.put(`/admin/categorias/${editando}`, form);
      toast('Categoria salva.');
      setEditando(null);
      lista.recarregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar.');
    }
  }

  async function remover(c: Categoria) {
    if (!window.confirm(`Remover a categoria "${c.nome}"?`)) return;
    try {
      await api.delete(`/admin/categorias/${c.id}`);
      toast('Categoria removida.');
      lista.recarregar();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao remover.', 'erro');
    }
  }

  return (
    <>
      <CabecalhoAdmin
        titulo="Categorias"
        descricao="Organização dos benefícios por segmento."
        acao={<button className="btn btn--primario" onClick={() => abrir()}><Plus size={18} /> Nova categoria</button>}
      />
      {lista.carregando ? <Carregando /> : lista.erro ? <Erro mensagem={lista.erro} onTentar={lista.recarregar} /> : (
        <div className="grade-categorias-admin">
          {lista.dados!.map((c) => (
            <div key={c.id} className="cartao categoria-admin">
              <span className={`categoria-admin__icone tom-${tomCategoria(c.slug)}`}><CategoriaIcone slug={c.slug} size={22} /></span>
              <div className="categoria-admin__texto">
                <strong>{c.nome}</strong>
                <span>{c.totalBeneficios} benefícios · {c.totalEstabelecimentos} parceiros</span>
              </div>
              <button className="btn-icone" onClick={() => abrir(c)} aria-label={`Editar ${c.nome}`}><Pencil size={18} /></button>
              <button className="btn-icone btn-icone--perigo" onClick={() => remover(c)} aria-label={`Remover ${c.nome}`}><Trash2 size={18} /></button>
            </div>
          ))}
        </div>
      )}

      <Modal
        aberto={editando !== null}
        titulo={editando === 'novo' ? 'Nova categoria' : 'Editar categoria'}
        onFechar={() => setEditando(null)}
        largura="pequena"
        rodape={
          <>
            <button className="btn btn--fantasma" onClick={() => setEditando(null)}>Cancelar</button>
            <button className="btn btn--primario" type="submit" form="form-categoria">Salvar</button>
          </>
        }
      >
        <form id="form-categoria" className="formulario" onSubmit={salvar}>
          {erro && <div className="alerta alerta--erro" role="alert">{erro}</div>}
          <div className="campo">
            <label htmlFor="c-nome">Nome</label>
            <input id="c-nome" value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} required />
          </div>
          <div className="campo">
            <label htmlFor="c-desc">Descrição</label>
            <textarea id="c-desc" rows={2} value={form.descricao} onChange={(e) => setForm((f) => ({ ...f, descricao: e.target.value }))} />
          </div>
        </form>
      </Modal>
    </>
  );
}
