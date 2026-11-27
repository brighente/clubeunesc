import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, Database, Gift, LayoutDashboard, Store, Tags, Ticket, Users } from 'lucide-react';

const LINKS = [
  { to: '/admin', label: 'Painel', icone: LayoutDashboard, end: true },
  { to: '/admin/resgates', label: 'Validar resgates', icone: Ticket },
  { to: '/admin/beneficios', label: 'Benefícios', icone: Gift },
  { to: '/admin/estabelecimentos', label: 'Estabelecimentos', icone: Store },
  { to: '/admin/categorias', label: 'Categorias', icone: Tags },
  { to: '/admin/alunos', label: 'Alunos e assinaturas', icone: Users },
  { to: '/admin/base-academica', label: 'Base acadêmica', icone: Database },
];

export function AdminLayout() {
  return (
    <div className="admin">
      <aside className="admin__menu">
        <Link to="/admin" className="admin__logo">
          <img src="/logo-clube-unesc.png" alt="Clube UNESC" />
          <span>Administração</span>
        </Link>
        <nav aria-label="Menu administrativo">
          {LINKS.map(({ to, label, icone: Icone, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icone size={18} aria-hidden /> {label}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="admin__voltar">
          <ArrowLeft size={16} /> Voltar ao site
        </Link>
      </aside>
      <main className="admin__conteudo" id="conteudo">
        <Outlet />
      </main>
    </div>
  );
}

export function CabecalhoAdmin({ titulo, descricao, acao }: { titulo: string; descricao?: string; acao?: React.ReactNode }) {
  return (
    <header className="admin-cabecalho">
      <div>
        <h1>{titulo}</h1>
        {descricao && <p>{descricao}</p>}
      </div>
      {acao}
    </header>
  );
}
