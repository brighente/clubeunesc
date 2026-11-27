import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, tokenStorage } from '../api/client';
import type { Usuario } from '../api/types';

interface DadosCadastro {
  ra: string;
  cpf: string;
  email: string;
  senha: string;
}

interface AuthContextValue {
  usuario: Usuario | null;
  carregando: boolean;
  entrar: (login: string, senha: string) => Promise<Usuario>;
  cadastrar: (dados: DadosCadastro) => Promise<Usuario>;
  sair: () => void;
  recarregar: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  const recarregar = useCallback(async () => {
    if (!tokenStorage.get()) {
      setUsuario(null);
      return;
    }
    try {
      setUsuario(await api.get<Usuario>('/auth/me'));
    } catch {
      tokenStorage.clear();
      setUsuario(null);
    }
  }, []);

  useEffect(() => {
    recarregar().finally(() => setCarregando(false));
  }, [recarregar]);

  const autenticar = useCallback(async (promessa: Promise<{ token: string; usuario: Usuario }>) => {
    const { token, usuario } = await promessa;
    tokenStorage.set(token);
    setUsuario(usuario);
    return usuario;
  }, []);

  const valor = useMemo<AuthContextValue>(
    () => ({
      usuario,
      carregando,
      recarregar,
      entrar: (login, senha) => autenticar(api.post('/auth/login', { login, senha })),
      cadastrar: (dados) => autenticar(api.post('/auth/cadastro', dados)),
      sair: () => {
        tokenStorage.clear();
        setUsuario(null);
      },
    }),
    [usuario, carregando, recarregar, autenticar],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
