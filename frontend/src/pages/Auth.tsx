import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, GraduationCap, Heart, Ticket } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { mascararCpf, primeiroNome } from '../utils/formatos';

function AuthLayout({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children: ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth__lateral">
        <Link to="/" className="auth__logo-link">
          <img src="/logo-simbolo.png" alt="Clube UNESC" className="auth__simbolo" />
        </Link>
        <h2>Benefícios para quem estuda.</h2>
        <ul>
          <li><Ticket size={20} /> Descontos em dezenas de parceiros</li>
          <li><GraduationCap size={20} /> Validação com sua matrícula UNESC</li>
          <li><Heart size={20} /> Salve seus favoritos e acompanhe resgates</li>
        </ul>
      </aside>
      <section className="auth__formulario">
        <Link to="/" className="auth__logo-mobile">
          <img src="/logo-clube-unesc.png" alt="Clube UNESC" />
        </Link>
        <h1>{titulo}</h1>
        <p className="auth__subtitulo">{subtitulo}</p>
        {children}
      </section>
    </div>
  );
}

function CampoSenha({ id, valor, onChange, autoComplete }: { id: string; valor: string; onChange: (v: string) => void; autoComplete: string }) {
  const [visivel, setVisivel] = useState(false);
  return (
    <div className="campo-senha">
      <input id={id} type={visivel ? 'text' : 'password'} value={valor} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required />
      <button type="button" className="btn-icone" onClick={() => setVisivel((v) => !v)} aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}>
        {visivel ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

function MensagemErro({ erro }: { erro: string | null }) {
  if (!erro) return null;
  return (
    <div className="alerta alerta--erro" role="alert">
      <AlertCircle size={18} aria-hidden /> <span>{erro}</span>
    </div>
  );
}

export function Login() {
  const { entrar, usuario } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = (location.state as { de?: string } | null)?.de ?? '/';
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={destino} replace />;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      const u = await entrar(login, senha);
      toast(`Bem-vindo(a) de volta, ${primeiroNome(u.nome)}!`);
      navigate(u.papel === 'ADMIN' && destino === '/' ? '/admin' : destino, { replace: true });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao entrar.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthLayout titulo="Bem-vindo(a)" subtitulo="Acesse com seu RA ou e-mail para ver seus benefícios.">
      <form onSubmit={enviar} className="formulario" noValidate>
        <MensagemErro erro={erro} />
        <div className="campo">
          <label htmlFor="login">RA ou e-mail</label>
          <input id="login" value={login} onChange={(e) => setLogin(e.target.value)} autoComplete="username" placeholder="Ex.: 123456" required autoFocus />
        </div>
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <CampoSenha id="senha" valor={senha} onChange={setSenha} autoComplete="current-password" />
        </div>
        <button className="btn btn--primario btn--bloco btn--grande" disabled={enviando || !login || !senha}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <p className="auth__alternativa">
        Ainda não tem conta? <Link to="/cadastro">Cadastre-se com seu RA</Link>
      </p>
      <details className="contas-demo">
        <summary>Contas de demonstração</summary>
        <ul>
          <li><code>123456</code> / <code>senha123</code> — aluna assinante</li>
          <li><code>234567</code> / <code>senha123</code> — aluno sem assinatura</li>
          <li><code>345678</code> / <code>senha123</code> — matrícula trancada</li>
          <li><code>admin@clubeunesc.com.br</code> / <code>admin123</code> — administrador</li>
        </ul>
      </details>
    </AuthLayout>
  );
}

export function Cadastro() {
  const { cadastrar, usuario } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ ra: '', cpf: '', email: '', senha: '', confirmar: '' });
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  const alterar = (campo: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    let valor = e.target.value;
    if (campo === 'ra') valor = valor.replace(/\D/g, '').slice(0, 6);
    if (campo === 'cpf') valor = mascararCpf(valor);
    setForm((f) => ({ ...f, [campo]: valor }));
  };

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (form.ra.length !== 6) return setErro('O RA deve conter exatamente 6 números.');
    if (form.senha.length < 6) return setErro('A senha deve ter pelo menos 6 caracteres.');
    if (form.senha !== form.confirmar) return setErro('As senhas não conferem.');
    setEnviando(true);
    try {
      const u = await cadastrar({ ra: form.ra, cpf: form.cpf, email: form.email, senha: form.senha });
      toast(`Conta criada! Bem-vindo(a) ao Clube, ${primeiroNome(u.nome)}.`);
      navigate('/', { replace: true });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao cadastrar.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthLayout titulo="Criar conta" subtitulo="Validamos seus dados com a base acadêmica da UNESC.">
      <form onSubmit={enviar} className="formulario" noValidate>
        <MensagemErro erro={erro} />
        <div className="formulario__linha">
          <div className="campo">
            <label htmlFor="ra">RA (matrícula)</label>
            <input id="ra" inputMode="numeric" value={form.ra} onChange={alterar('ra')} placeholder="6 dígitos" required autoFocus />
            <small>{form.ra.length}/6 dígitos</small>
          </div>
          <div className="campo">
            <label htmlFor="cpf">CPF</label>
            <input id="cpf" inputMode="numeric" value={form.cpf} onChange={alterar('cpf')} placeholder="000.000.000-00" required />
          </div>
        </div>
        <div className="campo">
          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" value={form.email} onChange={alterar('email')} autoComplete="email" placeholder="voce@email.com" required />
        </div>
        <div className="formulario__linha">
          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <CampoSenha id="senha" valor={form.senha} onChange={(v) => setForm((f) => ({ ...f, senha: v }))} autoComplete="new-password" />
          </div>
          <div className="campo">
            <label htmlFor="confirmar">Confirmar senha</label>
            <CampoSenha id="confirmar" valor={form.confirmar} onChange={(v) => setForm((f) => ({ ...f, confirmar: v }))} autoComplete="new-password" />
          </div>
        </div>
        <button className="btn btn--primario btn--bloco btn--grande" disabled={enviando}>
          {enviando ? 'Validando matrícula...' : 'Criar minha conta'}
        </button>
      </form>
      <p className="auth__alternativa">
        Já tem conta? <Link to="/login">Entrar</Link>
      </p>
      <details className="contas-demo">
        <summary>Dados para testar o cadastro</summary>
        <p>RA <code>456789</code> e CPF <code>529.982.247-25</code> (aluno com matrícula ativa e sem conta).</p>
      </details>
    </AuthLayout>
  );
}

export function NaoEncontrado() {
  return (
    <div className="container pagina nao-encontrado">
      <img src="/logo-simbolo.png" alt="" />
      <h1>Página não encontrada</h1>
      <p>O endereço acessado não existe ou foi removido.</p>
      <Link to="/" className="btn btn--primario">Voltar ao início</Link>
    </div>
  );
}
