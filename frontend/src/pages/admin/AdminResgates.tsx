import { useState, type FormEvent } from 'react';
import { CheckCircle2, ScanLine, XCircle } from 'lucide-react';
import { api } from '../../api/client';
import type { Resgate, StatusResgate } from '../../api/types';
import { useApi, useDebounce } from '../../utils/useApi';
import { formatarDataHora, formatarDesconto, STATUS_RESGATE } from '../../utils/formatos';
import { Carregando, Erro, Vazio } from '../../components/Estados';
import { CabecalhoAdmin } from './AdminLayout';

export function AdminResgates() {
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState<{ ok: true; resgate: Resgate } | { ok: false; mensagem: string } | null>(null);
  const [validando, setValidando] = useState(false);
  const [status, setStatus] = useState<StatusResgate | ''>('');
  const [busca, setBusca] = useState('');
  const buscaDebounced = useDebounce(busca);
  const lista = useApi(() => api.get<Resgate[]>('/admin/resgates', { status, busca: buscaDebounced }), [status, buscaDebounced]);

  async function validar(e: FormEvent) {
    e.preventDefault();
    setValidando(true);
    try {
      const resgate = await api.post<Resgate>('/admin/resgates/validar', { codigo });
      setResultado({ ok: true, resgate });
      setCodigo('');
      lista.recarregar();
    } catch (err) {
      setResultado({ ok: false, mensagem: err instanceof Error ? err.message : 'Erro ao validar.' });
    } finally {
      setValidando(false);
    }
  }

  return (
    <>
      <CabecalhoAdmin titulo="Validar resgates" descricao="Simula o estabelecimento confirmando o código apresentado pelo aluno." />

      <section className="cartao validador">
        <form onSubmit={validar} className="validador__form">
          <label htmlFor="codigo" className="sr-only">Código de resgate</label>
          <ScanLine size={22} aria-hidden />
          <input
            id="codigo"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="CU-XXXXXX"
            autoComplete="off"
            spellCheck={false}
          />
          <button className="btn btn--primario" disabled={validando || codigo.trim().length < 4}>
            {validando ? 'Validando...' : 'Validar código'}
          </button>
        </form>
        {resultado && (
          <div className={`validador__resultado ${resultado.ok ? 'is-ok' : 'is-erro'}`} role="status">
            {resultado.ok ? <CheckCircle2 size={28} /> : <XCircle size={28} />}
            {resultado.ok ? (
              <div>
                <strong>Código {resultado.resgate.codigo} validado!</strong>
                <p>
                  {resultado.resgate.beneficio.titulo} ({formatarDesconto(resultado.resgate.beneficio)}) em {resultado.resgate.beneficio.estabelecimento.nome}
                </p>
                <p>Aluno: {resultado.resgate.aluno?.nome} · RA {resultado.resgate.aluno?.ra}</p>
              </div>
            ) : (
              <div>
                <strong>Não foi possível validar</strong>
                <p>{resultado.mensagem}</p>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="cartao">
        <div className="barra-filtros">
          <h2 className="cartao__titulo">Últimos resgates</h2>
          <input type="search" placeholder="Código, aluno ou benefício" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar resgates" />
          <select value={status} onChange={(e) => setStatus(e.target.value as StatusResgate | '')} aria-label="Filtrar por status">
            <option value="">Todos os status</option>
            <option value="GERADO">Aguardando uso</option>
            <option value="UTILIZADO">Utilizados</option>
            <option value="EXPIRADO">Expirados</option>
          </select>
        </div>
        {lista.carregando ? (
          <Carregando />
        ) : lista.erro ? (
          <Erro mensagem={lista.erro} onTentar={lista.recarregar} />
        ) : lista.dados!.length === 0 ? (
          <Vazio titulo="Nenhum resgate encontrado" />
        ) : (
          <div className="tabela-container">
            <table className="tabela">
              <thead>
                <tr><th>Código</th><th>Aluno</th><th>Benefício</th><th>Gerado em</th><th>Status</th></tr>
              </thead>
              <tbody>
                {lista.dados!.map((r) => (
                  <tr key={r.id}>
                    <td><code>{r.codigo}</code></td>
                    <td>{r.aluno?.nome}<small>RA {r.aluno?.ra}</small></td>
                    <td>{r.beneficio.titulo}<small>{r.beneficio.estabelecimento.nome}</small></td>
                    <td>{formatarDataHora(r.geradoEm)}</td>
                    <td><span className={`status status--${r.status.toLowerCase()}`}>{STATUS_RESGATE[r.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
