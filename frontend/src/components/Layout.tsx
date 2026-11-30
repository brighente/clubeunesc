import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, Home, LayoutDashboard, LogOut, Search, Ticket, User, Crown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { primeiroNome } from '../utils/formatos';
import { iniciais as calcularIniciais } from './Carteirinha';

function MenuUsuario() {
  const { usuario, sair } = useAuth();
  const navigate = useNavigate();
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fechar = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setAberto(false);
    document.addEventListener('click', fechar);
    return () => document.removeEventListener('click', fechar);
  }, []);

  if (!usuario) return null;
  const iniciais = calcularIniciais(usuario.nome);

  return (
    <div className="menu-usuario" ref={ref}>
      <button className="menu-usuario__botao" onClick={() => setAberto((a) => !a)} aria-expanded={aberto} aria-haspopup="menu">
        <span className="avatar" aria-hidden>
          {iniciais}
        </span>
        <span className="menu-usuario__nome">
          Olá, <strong>{primeiroNome(usuario.nome)}</strong>
        </span>
        {usuario.assinatura && <Crown size={14} className="menu-usuario__coroa" aria-label="Assinante" />}
        <ChevronDown size={16} aria-hidden />
      </button>
      {aberto && (
        <div className="menu-usuario__lista" role="menu" onClick={() => setAberto(false)}>
          <Link to="/conta" role="menuitem">
            <User size={16} /> Minha conta
          </Link>
          <Link to="/meus-resgates" role="menuitem">
            <Ticket size={16} /> Meus resgates
          </Link>
          {usuario.papel === 'ADMIN' && (
            <Link to="/admin" role="menuitem">
              <LayoutDashboard size={16} /> Painel administrativo
            </Link>
          )}
          <button
            role="menuitem"
            onClick={() => {
              sair();
              navigate('/');
            }}
          >
            <LogOut size={16} /> Sair
          </button>
        </div>
      )}
    </div>
  );
}

function Header() {
  const { usuario } = useAuth();
  return (
    <header className={`header ${usuario ? 'header--logado' : ''}`}>
      <div className="container header__conteudo">
        {usuario && (
          <Link to="/conta" className="header__saudacao so-mobile" aria-label="Minha conta">
            <span className="avatar avatar--grande" aria-hidden>
              {calcularIniciais(usuario.nome)}
            </span>
            <span>
              Olá!
              <strong>{primeiroNome(usuario.nome)}</strong>
            </span>
          </Link>
        )}
        <Link to="/" className="header__logo" aria-label="Clube UNESC — página inicial">
          <img src="/logo-clube-unesc.png" alt="Clube UNESC" />
        </Link>
        <nav className="header__nav" aria-label="Navegação principal">
          <NavLink to="/" end>
            Início
          </NavLink>
          <NavLink to="/beneficios">Benefícios</NavLink>
          <NavLink to="/parceiros">Parceiros</NavLink>
          {usuario && <NavLink to="/favoritos">Favoritos</NavLink>}
        </nav>
        <div className="header__acoes">
          {usuario ? (
            <MenuUsuario />
          ) : (
            <>
              <Link to="/login" className="btn btn--fantasma">
                Entrar
              </Link>
              <Link to="/cadastro" className="btn btn--primario header__cadastro">
                Criar conta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function NavInferior() {
  const { usuario } = useAuth();
  return (
    <nav className="nav-inferior" aria-label="Navegação">
      <NavLink to="/beneficios">
        <Search size={22} aria-hidden />
        Buscar
      </NavLink>
      <NavLink to={usuario ? '/favoritos' : '/login'}>
        <Heart size={22} aria-hidden />
        Favoritos
      </NavLink>
      <NavLink to="/" end className="nav-inferior__inicio">
        <Home size={22} aria-hidden />
        Início
      </NavLink>
      <NavLink to={usuario ? '/meus-resgates' : '/login'}>
        <Ticket size={22} aria-hidden />
        Resgates
      </NavLink>
      <NavLink to={usuario ? '/conta' : '/login'}>
        <User size={22} aria-hidden />
        {usuario ? 'Conta' : 'Entrar'}
      </NavLink>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__conteudo">
        <img src="/logo-simbolo.png" alt="" className="footer__simbolo" />
        <div>
          <strong>Clube UNESC</strong> · Benefícios para quem estuda
          <p>Protótipo acadêmico — Engenharia de Software II. Todos os dados exibidos são fictícios.</p>
        </div>
      </div>
    </footer>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <a href="#conteudo" className="pular-link">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="app__main">
        <Outlet />
      </main>
      <Footer />
      <NavInferior />
    </div>
  );
}
