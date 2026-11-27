import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { Layout } from './components/Layout';
import { RotaProtegida } from './components/RotaProtegida';
import { Home } from './pages/Home';
import { Beneficios } from './pages/Beneficios';
import { BeneficioDetalhe } from './pages/BeneficioDetalhe';
import { ParceiroDetalhe, Parceiros } from './pages/Parceiros';
import { Favoritos } from './pages/Favoritos';
import { MeusResgates } from './pages/MeusResgates';
import { Conta } from './pages/Conta';
import { Cadastro, Login, NaoEncontrado } from './pages/Auth';
import { AdminLayout } from './pages/admin/AdminLayout';
import { Dashboard } from './pages/admin/Dashboard';
import { AdminResgates } from './pages/admin/AdminResgates';
import { AdminBeneficios } from './pages/admin/AdminBeneficios';
import { AdminEstabelecimentos } from './pages/admin/AdminEstabelecimentos';
import { AdminCategorias } from './pages/admin/AdminCategorias';
import { AdminAlunos } from './pages/admin/AdminAlunos';
import { AdminBaseAcademica } from './pages/admin/AdminBaseAcademica';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />

            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="beneficios" element={<Beneficios />} />
              <Route path="beneficios/:id" element={<BeneficioDetalhe />} />
              <Route path="parceiros" element={<Parceiros />} />
              <Route path="parceiros/:id" element={<ParceiroDetalhe />} />
              <Route element={<RotaProtegida />}>
                <Route path="favoritos" element={<Favoritos />} />
                <Route path="meus-resgates" element={<MeusResgates />} />
                <Route path="conta" element={<Conta />} />
              </Route>
              <Route path="*" element={<NaoEncontrado />} />
            </Route>

            <Route path="admin" element={<RotaProtegida papel="ADMIN" />}>
              <Route element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="resgates" element={<AdminResgates />} />
                <Route path="beneficios" element={<AdminBeneficios />} />
                <Route path="estabelecimentos" element={<AdminEstabelecimentos />} />
                <Route path="categorias" element={<AdminCategorias />} />
                <Route path="alunos" element={<AdminAlunos />} />
                <Route path="base-academica" element={<AdminBaseAcademica />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
