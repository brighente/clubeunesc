import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import type { Categoria, Estabelecimento } from '../../api/types';
import { useApi } from '../../utils/useApi';
import { useToast } from '../../contexts/ToastContext';
import { Carregando, Erro } from '../../components/Estados';
import { Modal } from '../../components/Modal';
import { CabecalhoAdmin } from './AdminLayout';

const CAMPOS = ['nome', 'descricao', 'endereco', 'bairro', 'cidade', 'telefone', 'whatsapp', 'instagram', 'site', 'categoriaId'] as const;
type Form = Record<(typeof CAMPOS)[number], string> & { ativo: boolean };

const VAZIO: Form = { nome: '', descricao: '', endereco: '', bairro: '', cidade: 'Criciúma - SC', telefone: '', whatsapp: '', instagram: '', site: '', categoriaId: '', ativo: true };

export function AdminEstabelecimentos() {
  const toast = useToast();
  const lista = useApi(() => api.get<Estabelecimento[]>('/admin/estabelecimentos'), []);
  const categorias = useApi(() => api.get<Categoria[]>('/admin/categorias'), []);
  const [editando, setEditando] = useState<number | 'novo' | null>(null);
  const [form, setForm] = useState<Form>(VAZIO);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [removendo, setRemovendo] = useState<Estabelecimento | null>(null);

  function abrir(e?: Estabelecimento) {
    setErro(null);
    setForm(
      e
        ? { ...VAZIO, ...Object.fromEntries(CAMPOS.map((c) => [c, String(e[c] ?? '')])), ativo: e.ativo }
        : VAZIO,
    );
    setEditando(e ? e.id : 'novo');
  }

  const alterar = (c: keyof Form) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [c]: ev.target.value }));

  async function salvar(ev: FormEvent) {
    ev.preventDefault();
    setErro(null);
    setSalvando(true);
    const corpo = { ...form, categoriaId: Number(form.categoriaId) };
    try {
      if (editando === 'novo') await api.post('/admin/estabelecimentos', corpo);
      else await api.put(`/admin/estabelecimentos/${editando}`, corpo);
      toast(editando === 'novo' ? 'Estabelecimento cadastrado.' : 'Estabelecimento atualizado.');
      setEditando(null);
      lista.recarregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar.');
    } finally {
      setSalvando(false);
    }
  }

  async function remover() {
    if (!removendo) return;
    try {
      const r = await api.delete<{ mensagem: string }>(`/admin/estabelecimentos/${removendo.id}`);
      toast(r.mensagem, 'info');
      setRemovendo(null);
      lista.recarregar();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao remover.', 'erro');
    }
  }

  const input = (c: keyof Form, rotulo: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="campo">
      <label htmlFor={`e-${c}`}>{rotulo}</label>
      <input id={`e-${c}`} value={form[c] as string} onChange={alterar(c)} {...props} />
    </div>
  );

  return (
    <>
      <CabecalhoAdmin
        titulo="Estabelecimentos"
        descricao="Parceiros que oferecem benefícios aos estudantes."
        acao={<button className="btn btn--primario" onClick={() => abrir()}><Plus size={18} /> Novo estabelecimento</button>}
      />
      <section className="cartao">
        {lista.carregando ? <Carregando /> : lista.erro ? <Erro mensagem={lista.erro} onTentar={lista.recarregar} /> : (
          <div className="tabela-container">
            <table className="tabela">
              <thead>
                <tr><th>Nome</th><th>Categoria</th><th>Endereço</th><th>Benefícios</th><th>Situação</th><th><span className="sr-only">Ações</span></th></tr>
              </thead>
              <tbody>
                {lista.dados!.map((e) => (
                  <tr key={e.id} className={e.ativo ? '' : 'is-inativo'}>
                    <td><span className="tabela__titulo">{e.nome}</span><small>{e.instagram}</small></td>
                    <td>{e.categoria?.nome}</td>
                    <td>{e.endereco}<small>{e.bairro}</small></td>
                    <td>{e.totalBeneficios}</td>
                    <td><span className={`status ${e.ativo ? 'status--ativa' : 'status--inativa'}`}>{e.ativo ? 'Ativo' : 'Inativo'}</span></td>
                    <td className="tabela__acoes">
                      <button className="btn-icone" onClick={() => abrir(e)} aria-label={`Editar ${e.nome}`}><Pencil size={18} /></button>
                      <button className="btn-icone btn-icone--perigo" onClick={() => setRemovendo(e)} aria-label={`Remover ${e.nome}`}><Trash2 size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        aberto={editando !== null}
        titulo={editando === 'novo' ? 'Novo estabelecimento' : 'Editar estabelecimento'}
        onFechar={() => setEditando(null)}
        largura="grande"
        rodape={
          <>
            <button className="btn btn--fantasma" onClick={() => setEditando(null)}>Cancelar</button>
            <button className="btn btn--primario" type="submit" form="form-estab" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
          </>
        }
      >
        <form id="form-estab" className="formulario" onSubmit={salvar}>
          {erro && <div className="alerta alerta--erro" role="alert">{erro}</div>}
          <div className="formulario__linha">
            {input('nome', 'Nome', { required: true })}
            <div className="campo">
              <label htmlFor="e-categoriaId">Categoria</label>
              <select id="e-categoriaId" value={form.categoriaId} onChange={alterar('categoriaId')} required>
                <option value="">Selecione...</option>
                {categorias.dados?.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
          </div>
          <div className="campo">
            <label htmlFor="e-descricao">Descrição</label>
            <textarea id="e-descricao" rows={3} value={form.descricao} onChange={alterar('descricao')} required />
          </div>
          <div className="formulario__linha">
            {input('endereco', 'Endereço', { required: true })}
            {input('bairro', 'Bairro', { required: true })}
          </div>
          <div className="formulario__linha">
            {input('cidade', 'Cidade')}
            {input('telefone', 'Telefone')}
          </div>
          <div className="formulario__linha">
            {input('whatsapp', 'WhatsApp')}
            {input('instagram', 'Instagram')}
          </div>
          {input('site', 'Site')}
          <div className="checkboxes">
            <label><input type="checkbox" checked={form.ativo} onChange={(e) => setForm((f) => ({ ...f, ativo: e.target.checked }))} /> Ativo</label>
          </div>
        </form>
      </Modal>

      <Modal
        aberto={Boolean(removendo)}
        titulo="Remover estabelecimento?"
        onFechar={() => setRemovendo(null)}
        largura="pequena"
        rodape={
          <>
            <button className="btn btn--fantasma" onClick={() => setRemovendo(null)}>Cancelar</button>
            <button className="btn btn--perigo" onClick={remover}>Remover</button>
          </>
        }
      >
        <p><strong>{removendo?.nome}</strong> será removido. Se possuir benefícios cadastrados, será apenas desativado.</p>
      </Modal>
    </>
  );
}
