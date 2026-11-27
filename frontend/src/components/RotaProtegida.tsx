import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Papel } from '../api/types';
import { useAuth } from '../contexts/AuthContext';
import { Carregando } from './Estados';

export function RotaProtegida({ papel }: { papel?: Papel }) {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) return <Carregando />;
  if (!usuario) return <Navigate to="/login" replace state={{ de: location.pathname }} />;
  if (papel && usuario.papel !== papel) return <Navigate to="/" replace />;
  return <Outlet />;
}
