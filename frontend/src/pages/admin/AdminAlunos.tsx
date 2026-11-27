import { useState } from 'react';
import { Crown } from 'lucide-react';
import { api } from '../../api/client';
import type { Assinatura, SituacaoAcademica } from '../../api/types';
import { useApi, useDebounce } from '../../utils/useApi';
import { useToast } from '../../contexts/ToastContext';
import { formatarData, SITUACAO } from '../../utils/formatos';
import { Carregando, Erro, Vazio } from '../../components/Estados';
import { CabecalhoAdmin } from './AdminLayout';

interface Aluno {
  id: number;
  nome: string;
  email: string;
  ra: string | null;
  curso: string | null;
  situacao: SituacaoAcademica | null;
  assinatura: Assinatura | null;
  totalResgates: number;
}

export function AdminAlunos() {
  const toast = useToast();
  const [busca, setBusca] = useState('');
  const buscaDebounced = useDebounce(busca);
  const lista = useApi(() => api.get<Aluno[]>('/admin/alunos', { busca: buscaDebounced }), [buscaDebounced]);
  const [processando, setProcessando] = useState<number | null>(null);

  async function alterarAssinatura(aluno: Aluno, acao: 'ativar' | 'inativar') {
    setProcessando(aluno.id);
    try {
      await api.patch(`/admin/alunos/${aluno.id}/assinatura`, { acao });
      toast(acao === 'ativar' ? `Assinatura de ${aluno.nome} ativada (30 dias).` : `Assinatura de ${aluno.nome} inativada.`);
      lista.recarregar();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erro.', 'erro');
    } finally {
      setProcessando(null);
    }
  }

  return (
    <>
      <CabecalhoAdmin titulo="Alunos e assinaturas" descricao="Consulte os alunos cadastrados e controle a situação das assinaturas." />
      <section className="cartao">
        <div className="barra-filtros">
          <input type="search" placeholder="Buscar por nome, e-mail ou RA" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar alunos" />
        </div>
        {lista.carregando ? <Carregando /> : lista.erro ? <Erro mensagem={lista.erro} onTentar={lista.recarregar} /> : lista.dados!.length === 0 ? (
          <Vazio titulo="Nenhum aluno encontrado" />
        ) : (
          <div className="tabela-container">
            <table className="tabela">
              <thead>
                <tr><th>Aluno</th><th>RA</th><th>Matrícula</th><th>Assinatura</th><th>Resgates</th><th><span className="sr-only">Ações</span></th></tr>
              </thead>
              <tbody>
                {lista.dados!.map((a) => (
                  <tr key={a.id}>
                    <td><span className="tabela__titulo">{a.nome}</span><small>{a.curso}</small></td>
                    <td><code>{a.ra}</code></td>
                    <td>{a.situacao && <span className={`status status--${a.situacao.toLowerCase()}`}>{SITUACAO[a.situacao]}</span>}</td>
                    <td>
                      {a.assinatura ? (
                        <span className="status status--ativa"><Crown size={12} /> {a.assinatura.plano === 'MENSAL' ? 'Mensal' : 'Semestral'} até {formatarData(a.assinatura.fim)}</span>
                      ) : (
                        <span className="status status--inativa">Sem assinatura</span>
                      )}
                    </td>
                    <td>{a.totalResgates}</td>
                    <td className="tabela__acoes">
                      {a.assinatura ? (
                        <button className="btn btn--pequeno btn--perigo-contorno" disabled={processando === a.id} onClick={() => alterarAssinatura(a, 'inativar')}>Inativar</button>
                      ) : (
                        <button className="btn btn--pequeno btn--contorno" disabled={processando === a.id || a.situacao !== 'ATIVO'} onClick={() => alterarAssinatura(a, 'ativar')}>Ativar</button>
                      )}
                    </td>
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
