import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { PrivateRoute } from "../components/auth/PrivateRoute";
import Layout from "../components/layout/Layout";
import Login from "../pages/Login";
import RedefinirSenha from "../pages/RedefinirSenha";
import MeuPerfil from "../pages/MeuPerfil";
import ListaClientes from "../pages/clientes/ListaClientes";
import CriarCliente from "../pages/clientes/CriarCliente";
import DetalharCliente from "../pages/clientes/DetalharCliente";
import EditarCliente from "../pages/clientes/EditarCliente";
import ListaColaboradores from "../pages/colaboradores/ListaColaboradores";
import CriarColaborador from "../pages/colaboradores/CriarColaborador";
import DetalharColaborador from "../pages/colaboradores/DetalharColaborador";
import EditarColaborador from "../pages/colaboradores/EditarColaborador";
import ListaServicos from "../pages/servicos/ListaServicos";
import CriarServico from "../pages/servicos/CriarServico";
import DetalharServico from "../pages/servicos/DetalharServico";
import EditarServico from "../pages/servicos/EditarServico";
import CriarOrcamento from "../pages/orcamentos/CriarOrcamento";
import { ListaOrcamentos } from "../pages/orcamentos/ListaOrcamentos";
import DefinicaoTecnicaOrcamento from "../pages/orcamentos/DefinicaoTecnicaOrcamento";
import DetalharOrcamento from "../pages/orcamentos/DetalharOrcamento";
import EditarRascunhoOrcamento from "../pages/orcamentos/EditarRascunhoOrcamento";
import AvaliacaoTecnicaOrcamento from "../pages/orcamentos/AvaliacaoTecnicaOrcamento";
import PrecificacaoOrcamento from "../pages/orcamentos/PrecificacaoOrcamento";
import ListaOrdensServico from "../pages/ordensServico/ListaOrdensServico";
import DetalharOrdemServico from "../pages/ordensServico/DetalharOrdemServico";

/*
 * As telas com gráficos carregam à parte, para o Recharts não entrar no
 * arquivo principal.
 */
const Home = lazy(() => import("../pages/Home"));
const Relatorios = lazy(() => import("../pages/relatorios/Relatorios"));

function CarregandoPagina() {
  return (
    <p className="flex items-center justify-center mt-8 text-gray-500 text-sm font-bold">
      Carregando...
    </p>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/redefinir-senha" element={<RedefinirSenha />} />
      <Route element={<PrivateRoute />}>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <Suspense fallback={<CarregandoPagina />}>
                <Home />
              </Suspense>
            }
          />
          <Route path="clientes" element={<ListaClientes />} />
          <Route path="clientes/novo" element={<CriarCliente />} />
          <Route path="clientes/:id" element={<DetalharCliente />} />
          <Route path="clientes/:id/editar" element={<EditarCliente />} />
          <Route path="colaboradores" element={<ListaColaboradores />} />
          <Route path="colaboradores/novo" element={<CriarColaborador />} />
          <Route path="colaboradores/:id" element={<DetalharColaborador />} />
          <Route path="colaboradores/:id/editar" element={<EditarColaborador />} />
          <Route path="servicos" element={<ListaServicos />} />
          <Route path="servicos/novo" element={<CriarServico />} />
          <Route path="servicos/:id" element={<DetalharServico />} />
          <Route path="servicos/:id/editar" element={<EditarServico />} />
          <Route path="orcamentos" element={<ListaOrcamentos />} />
          <Route path="orcamentos/novo" element={<CriarOrcamento />} />
          <Route path="orcamentos/:id" element={<DetalharOrcamento />} />
          <Route path="orcamentos/:id/editar" element={<EditarRascunhoOrcamento />} />
          <Route path="orcamentos/:id/definicao-tecnica" element={<DefinicaoTecnicaOrcamento />} />
          <Route path="orcamentos/:id/avaliacao-tecnica" element={<AvaliacaoTecnicaOrcamento />} />
          <Route path="orcamentos/:id/precificacao" element={ <PrecificacaoOrcamento />} />
          <Route path="ordens-servico" element={<ListaOrdensServico />} />
          <Route path="ordens-servico/:id" element={<DetalharOrdemServico />} />
          <Route
            path="relatorios"
            element={
              <Suspense fallback={<CarregandoPagina />}>
                <Relatorios />
              </Suspense>
            }
          />
          <Route path="meu-perfil" element={<MeuPerfil />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}