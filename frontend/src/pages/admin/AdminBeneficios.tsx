import { useState, type FormEvent } from 'react';
import { Crown, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import type { Beneficio, Categoria, Estabelecimento, TipoDesconto } from '../../api/types';
import { useApi, useDebounce } from '../../utils/useApi';
import { useToast } from '../../contexts/ToastContext';
import { formatarData, formatarDesconto, TIPO_DESCONTO } from '../../utils/formatos';
import { Carregando, Erro, Vazio } from '../../components/Estados';
import { Modal } from '../../components/Modal';
import { CabecalhoAdmin } from './AdminLayout';

interface FormBeneficio {
  titulo: string;
  descricao: string;
  tipoDesconto: TipoDesconto;
  valorDesconto: string;
  condicoes: string;
  validoAte: string;
  destaque: boolean;
  exclusivoAssinante: boolean;
  limitePorUsuario: string;
  ativo: boolean;
  estabelecimentoId: string;
  categoriaId: string;
}

const VAZIO: FormBeneficio = {
  titulo: '', descricao: '', tipoDesconto: 'PERCENTUAL', valorDesconto: '', condicoes: '', validoAte: '',
  destaque: false, exclusivoAssinante: false, limitePorUsuario: '', ativo: true, estabelecimentoId: '', categoriaId: '',
};

const paraForm = (b: Beneficio): FormBeneficio => ({
  titulo: b.titulo,
  descricao: b.descricao,
  tipoDesconto: b.tipoDesconto,
  valorDesconto: b.valorDesconto?.toString() ?? '',
  condicoes: b.condicoes,
  validoAte: b.validoAte ? new Date(b.validoAte).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }) : '',
  destaque: b.destaque,
  exclusivoAssinante: b.exclusivoAssinante,
  limitePorUsuario: b.limitePorUsuario?.toString() ?? '',
  ativo: b.ativo,
  estabelecimentoId: String(b.estabelecimentoId),
  categoriaId: String(b.categoriaId),
});

export function AdminBeneficios() {
  const toast = useToast();
  const [busca, setBusca] = useState('');
  const [ativo, setAtivo] = useState('');
  const buscaDebounced = useDebounce(busca);
  const lista = useApi(() => api.get<Beneficio[]>('/admin/beneficios', { busca: buscaDebounced, ativo }), [buscaDebounced, ativo]);
  const categorias = useApi(() => api.get<Categoria[]>('/admin/categorias'), []);
  const estabelecimentos = useApi(() => api.get<Estabelecimento[]>('/admin/estabelecimentos'), []);

  const [editando, setEditando] = useState<number | 'novo' | null>(null);
  const [form, setForm] = useState<FormBeneficio>(VAZIO);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [removendo, setRemovendo] = useState<Beneficio | null>(null);

  const abrir = (b?: Beneficio) => {
    setErro(null);
    setForm(b ? paraForm(b) : VAZIO);
    setEditando(b ? b.id : 'novo');
  };

  const campo = <K extends keyof FormBeneficio>(chave: K, valor: FormBeneficio[K]) => setForm((f) => ({ ...f, [chave]: valor }));

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setSalvando(true);
    const corpo = {
      ...form,
      valorDesconto: form.tipoDesconto === 'BRINDE' || !form.valorDesconto ? null : Number(form.valorDesconto),
      limitePorUsuario: form.limitePorUsuario ? Number(form.limitePorUsuario) : null,
      validoAte: form.validoAte || null,
      estabelecimentoId: Number(form.estabelecimentoId),
      categoriaId: Number(form.categoriaId),
    };
    try {
      if (editando === 'novo') await api.post('/admin/beneficios', corpo);
      else await api.put(`/admin/beneficios/${editando}`, corpo);
      toast(editando === 'novo' ? 'Benefício cadastrado.' : 'Benefício atualizado.');
      setEditando(null);
      lista.recarregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar.');
    } finally {
      setSalvando(false);
    }
  }

  async function alternarAtivo(b: Beneficio) {
    try {
      await api.patch(`/admin/beneficios/${b.id}/ativo`, { ativo: !b.ativo });
      lista.setDados((l) => l && l.map((x) => (x.id === b.id ? { ...x, ativo: !b.ativo } : x)));
      toast(b.ativo ? 'Benefício desativado.' : 'Benefício ativado.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro.', 'erro');
    }
  }

  async function remover() {
    if (!removendo) return;
    try {
      const r = await api.delete<{ mensagem: string }>(`/admin/beneficios/${removendo.id}`);
      toast(r.mensagem, 'info');
      setRemovendo(null);
      lista.recarregar();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro ao remover.', 'erro');
    }
  }

  return (
    <>
      <CabecalhoAdmin
        titulo="Benefícios"
        descricao="Cadastre, edite, ative ou desative os benefícios oferecidos."
        acao={<button className="btn btn--primario" onClick={() => abrir()}><Plus size={18} /> Novo benefício</button>}
      />
      <section className="cartao">
        <div className="barra-filtros">
          <input type="search" placeholder="Buscar por título, parceiro ou categoria" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar" />
          <select value={ativo} onChange={(e) => setAtivo(e.target.value)} aria-label="Filtrar por situação">
            <option value="">Todos</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
        </div>
        {lista.carregando ? <Carregando /> : lista.erro ? <Erro mensagem={lista.erro} onTentar={lista.recarregar} /> : lista.dados!.length === 0 ? (
          <Vazio titulo="Nenhum benefício encontrado" />
        ) : (
          <div className="tabela-container">
            <table className="tabela">
              <thead>
                <tr><th>Benefício</th><th>Desconto</th><th>Validade</th><th>Resgates</th><th>Ativo</th><th><span className="sr-only">Ações</span></th></tr>
              </thead>
              <tbody>
                {lista.dados!.map((b) => (
                  <tr key={b.id} className={b.ativo ? '' : 'is-inativo'}>
                    <td>
                      <span className="tabela__titulo">
                        {b.titulo}
                        {b.destaque && <Star size={14} className="icone-destaque" aria-label="Em destaque" />}
                        {b.exclusivoAssinante && <Crown size={14} className="icone-exclusivo" aria-label="Exclusivo" />}
                      </span>
                      <small>{b.estabelecimento.nome} · {b.categoria.nome}</small>
                    </td>
                    <td><span className="selo-desconto selo-desconto--tabela">{formatarDesconto(b)}</span></td>
                    <td>{b.validoAte ? formatarData(b.validoAte) : 'Sem prazo'}</td>
                    <td>{b.totalResgates}</td>
                    <td>
                      <label className="interruptor">
                        <input type="checkbox" checked={b.ativo} onChange={() => alternarAtivo(b)} aria-label={`${b.ativo ? 'Desativar' : 'Ativar'} ${b.titulo}`} />
                        <span />
                      </label>
                    </td>
                    <td className="tabela__acoes">
                      <button className="btn-icone" onClick={() => abrir(b)} aria-label={`Editar ${b.titulo}`}><Pencil size={18} /></button>
                      <button className="btn-icone btn-icone--perigo" onClick={() => setRemovendo(b)} aria-label={`Remover ${b.titulo}`}><Trash2 size={18} /></button>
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
        titulo={editando === 'novo' ? 'Novo benefício' : 'Editar benefício'}
        onFechar={() => setEditando(null)}
        largura="grande"
        rodape={
          <>
            <button className="btn btn--fantasma" onClick={() => setEditando(null)}>Cancelar</button>
            <button className="btn btn--primario" type="submit" form="form-beneficio" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
          </>
        }
      >
        <form id="form-beneficio" className="formulario" onSubmit={salvar}>
          {erro && <div className="alerta alerta--erro" role="alert">{erro}</div>}
          <div className="campo">
            <label htmlFor="b-titulo">Título</label>
            <input id="b-titulo" value={form.titulo} onChange={(e) => campo('titulo', e.target.value)} required />
          </div>
          <div className="campo">
            <label htmlFor="b-descricao">Descrição</label>
            <textarea id="b-descricao" rows={3} value={form.descricao} onChange={(e) => campo('descricao', e.target.value)} required />
          </div>
          <div className="formulario__linha">
            <div className="campo">
              <label htmlFor="b-estab">Estabelecimento</label>
              <select
                id="b-estab"
                value={form.estabelecimentoId}
                onChange={(e) => {
                  const est = estabelecimentos.dados?.find((x) => x.id === Number(e.target.value));
                  setForm((f) => ({ ...f, estabelecimentoId: e.target.value, categoriaId: f.categoriaId || String(est?.categoriaId ?? '') }));
                }}
                required
              >
                <option value="">Selecione...</option>
                {estabelecimentos.dados?.map((e) => <option key={e.id} value={e.id}>{e.nome}{e.ativo ? '' : ' (inativo)'}</option>)}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="b-cat">Categoria</label>
              <select id="b-cat" value={form.categoriaId} onChange={(e) => campo('categoriaId', e.target.value)} required>
                <option value="">Selecione...</option>
                {categorias.dados?.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
          </div>
          <div className="formulario__linha">
            <div className="campo">
              <label htmlFor="b-tipo">Tipo de desconto</label>
              <select id="b-tipo" value={form.tipoDesconto} onChange={(e) => campo('tipoDesconto', e.target.value as TipoDesconto)}>
                {Object.entries(TIPO_DESCONTO).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="b-valor">{form.tipoDesconto === 'PERCENTUAL' ? 'Percentual (%)' : 'Valor (R$)'}</label>
              <input id="b-valor" type="number" min="0" step="0.01" value={form.valorDesconto} onChange={(e) => campo('valorDesconto', e.target.value)} disabled={form.tipoDesconto === 'BRINDE'} />
            </div>
          </div>
          <div className="campo">
            <label htmlFor="b-cond">Condições de uso</label>
            <textarea id="b-cond" rows={2} value={form.condicoes} onChange={(e) => campo('condicoes', e.target.value)} required />
          </div>
          <div className="formulario__linha">
            <div className="campo">
              <label htmlFor="b-validade">Válido até (opcional)</label>
              <input id="b-validade" type="date" value={form.validoAte} onChange={(e) => campo('validoAte', e.target.value)} />
            </div>
            <div className="campo">
              <label htmlFor="b-limite">Limite por aluno (opcional)</label>
              <input id="b-limite" type="number" min="1" value={form.limitePorUsuario} onChange={(e) => campo('limitePorUsuario', e.target.value)} placeholder="Sem limite" />
            </div>
          </div>
          <div className="checkboxes">
            <label><input type="checkbox" checked={form.destaque} onChange={(e) => campo('destaque', e.target.checked)} /> Em destaque na página inicial</label>
            <label><input type="checkbox" checked={form.exclusivoAssinante} onChange={(e) => campo('exclusivoAssinante', e.target.checked)} /> Exclusivo para assinantes</label>
            <label><input type="checkbox" checked={form.ativo} onChange={(e) => campo('ativo', e.target.checked)} /> Ativo</label>
          </div>
        </form>
      </Modal>

      <Modal
        aberto={Boolean(removendo)}
        titulo="Remover benefício?"
        onFechar={() => setRemovendo(null)}
        largura="pequena"
        rodape={
          <>
            <button className="btn btn--fantasma" onClick={() => setRemovendo(null)}>Cancelar</button>
            <button className="btn btn--perigo" onClick={remover}>Remover</button>
          </>
        }
      >
        <p><strong>{removendo?.titulo}</strong> será removido. Se já houver resgates registrados, ele será apenas desativado para manter o histórico.</p>
      </Modal>
    </>
  );
}
