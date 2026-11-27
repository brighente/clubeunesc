import { useState, type FormEvent } from 'react';
import { Info, Plus } from 'lucide-react';
import { api } from '../../api/client';
import type { SituacaoAcademica } from '../../api/types';
import { useApi, useDebounce } from '../../utils/useApi';
import { useToast } from '../../contexts/ToastContext';
import { mascararCpf, SITUACAO } from '../../utils/formatos';
import { Carregando, Erro, Vazio } from '../../components/Estados';
import { Modal } from '../../components/Modal';
import { CabecalhoAdmin } from './AdminLayout';

interface Registro {
  id: number;
  ra: string;
  cpf: string;
  nome: string;
  emailInstitucional: string;
  curso: string;
  fase: number;
  situacao: SituacaoAcademica;
  possuiConta: boolean;
}

const VAZIO = { ra: '', cpf: '', nome: '', curso: '', fase: '1', situacao: 'ATIVO' as SituacaoAcademica };

export function AdminBaseAcademica() {
  const toast = useToast();
  const [busca, setBusca] = useState('');
  const [situacao, setSituacao] = useState('');
  const buscaDebounced = useDebounce(busca);
  const lista = useApi(() => api.get<Registro[]>('/admin/registros-academicos', { busca: buscaDebounced, situacao }), [buscaDebounced, situacao]);
  const [novo, setNovo] = useState(false);
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState<string | null>(null);

  async function alterarSituacao(r: Registro, nova: SituacaoAcademica) {
    try {
      const atualizado = await api.patch<Registro>(`/admin/registros-academicos/${r.id}`, { situacao: nova });
      lista.setDados((l) => l && l.map((x) => (x.id === r.id ? atualizado : x)));
      toast(`Matrícula de ${r.nome} agora está "${SITUACAO[nova]}".`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro.', 'erro');
    }
  }

  async function criar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    try {
      await api.post('/admin/registros-academicos', { ...form, fase: Number(form.fase) });
      toast('Registro acadêmico criado.');
      setNovo(false);
      setForm(VAZIO);
      lista.recarregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao criar.');
    }
  }

  return (
    <>
      <CabecalhoAdmin
        titulo="Base acadêmica (simulada)"
        descricao="Substitui a integração com o sistema da UNESC. O cadastro de alunos é validado contra estes registros."
        acao={<button className="btn btn--primario" onClick={() => { setErro(null); setNovo(true); }}><Plus size={18} /> Nova matrícula</button>}
      />
      <div className="alerta alerta--info">
        <Info size={18} aria-hidden />
        <span>Altere a situação de uma matrícula para demonstrar as regras de elegibilidade: alunos trancados ou formados não podem resgatar benefícios.</span>
      </div>
      <section className="cartao">
        <div className="barra-filtros">
          <input type="search" placeholder="Buscar por nome, RA ou curso" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar registros" />
          <select value={situacao} onChange={(e) => setSituacao(e.target.value)} aria-label="Filtrar por situação">
            <option value="">Todas as situações</option>
            {Object.entries(SITUACAO).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        {lista.carregando ? <Carregando /> : lista.erro ? <Erro mensagem={lista.erro} onTentar={lista.recarregar} /> : lista.dados!.length === 0 ? (
          <Vazio titulo="Nenhum registro encontrado" />
        ) : (
          <div className="tabela-container">
            <table className="tabela">
              <thead>
                <tr><th>RA</th><th>Nome</th><th>CPF</th><th>Curso</th><th>Conta</th><th>Situação</th></tr>
              </thead>
              <tbody>
                {lista.dados!.map((r) => (
                  <tr key={r.id}>
                    <td><code>{r.ra}</code></td>
                    <td><span className="tabela__titulo">{r.nome}</span><small>{r.emailInstitucional}</small></td>
                    <td>{mascararCpf(r.cpf)}</td>
                    <td>{r.curso}<small>{r.fase}ª fase</small></td>
                    <td>{r.possuiConta ? 'Sim' : 'Não'}</td>
                    <td>
                      <select className={`select-status status--${r.situacao.toLowerCase()}`} value={r.situacao} onChange={(e) => alterarSituacao(r, e.target.value as SituacaoAcademica)} aria-label={`Situação de ${r.nome}`}>
                        {Object.entries(SITUACAO).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        aberto={novo}
        titulo="Nova matrícula"
        onFechar={() => setNovo(false)}
        rodape={
          <>
            <button className="btn btn--fantasma" onClick={() => setNovo(false)}>Cancelar</button>
            <button className="btn btn--primario" type="submit" form="form-registro">Criar</button>
          </>
        }
      >
        <form id="form-registro" className="formulario" onSubmit={criar}>
          {erro && <div className="alerta alerta--erro" role="alert">{erro}</div>}
          <div className="formulario__linha">
            <div className="campo">
              <label htmlFor="r-ra">RA</label>
              <input id="r-ra" inputMode="numeric" value={form.ra} onChange={(e) => setForm((f) => ({ ...f, ra: e.target.value.replace(/\D/g, '').slice(0, 6) }))} placeholder="6 dígitos" required />
            </div>
            <div className="campo">
              <label htmlFor="r-cpf">CPF</label>
              <input id="r-cpf" inputMode="numeric" value={form.cpf} onChange={(e) => setForm((f) => ({ ...f, cpf: mascararCpf(e.target.value) }))} required />
            </div>
          </div>
          <div className="campo">
            <label htmlFor="r-nome">Nome completo</label>
            <input id="r-nome" value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} required />
          </div>
          <div className="formulario__linha">
            <div className="campo">
              <label htmlFor="r-curso">Curso</label>
              <input id="r-curso" value={form.curso} onChange={(e) => setForm((f) => ({ ...f, curso: e.target.value }))} required />
            </div>
            <div className="campo">
              <label htmlFor="r-fase">Fase</label>
              <input id="r-fase" type="number" min="1" max="12" value={form.fase} onChange={(e) => setForm((f) => ({ ...f, fase: e.target.value }))} required />
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
