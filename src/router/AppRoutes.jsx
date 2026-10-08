import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { PrivateRoute } from "../components/auth/PrivateRoute";
import Layout from "../components/layout/Layout";
import Login from "../pages/Login";
import RedefinirSenha from "../pages/RedefinirSenha";
import Home from "../pages/Home";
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
import CriarOrc1a from "../pages/orcamentos/CriarOrc1a";
import CriarOrc1b from "../pages/orcamentos/CriarOrc1b";
import CriarOrc2 from "../pages/orcamentos/CriarOrc2";
import CriarOrc3 from "../pages/orcamentos/CriarOrc3";
import CriarOrc4 from "../pages/orcamentos/CriarOrc4";
import { DetalharOrcamento1 } from "../pages/orcamentos/DetalharOrcamento1";
import { DetalharOrcamento2 } from "../pages/orcamentos/DetalharOrcamento2";
import { ListaOrcamentos } from "../pages/orcamentos/ListaOrcamentos";
import { ListaOrc1 } from "../pages/orcamentos/ListaOrc1";
import { DetalharOrcamento3 } from "../pages/orcamentos/DetalharOrcamento3";
import DefinicaoTecnicaOrcamento from "../pages/orcamentos/DefinicaoTecnicaOrcamento";
import DetalharOrcamento from "../pages/orcamentos/DetalharOrcamento";
import EditarRascunhoOrcamento from "../pages/orcamentos/EditarRascunhoOrcamento";
import AvaliacaoTecnicaOrcamento from "../pages/orcamentos/AvaliacaoTecnicaOrcamento";
import PrecificacaoOrcamento from "../pages/orcamentos/PrecificacaoOrcamento";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/redefinir-senha" element={<RedefinirSenha />} />
      <Route element={<PrivateRoute />}>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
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
          <Route path="orcamentos1" element={<ListaOrc1 />} />
          <Route path="orcamentos/novo" element={<CriarOrcamento />} />
          <Route path="orcamentos/:id" element={<DetalharOrcamento />} />
          <Route path="orcamentos/:id/editar" element={<EditarRascunhoOrcamento />} />
          {/*<Route path="orcamentos/1" element={<DetalharOrcamento1 />} />
          <Route path="orcamentos/2" element={<DetalharOrcamento2 />} />
          <Route path="orcamentos/3" element={<DetalharOrcamento3 />} /> */}
          <Route path="orcamentos/novo1a" element={<CriarOrc1a />} />
          <Route path="orcamentos/novo1b" element={<CriarOrc1b />} />
          <Route path="orcamentos/:id/definicao-tecnica" element={<DefinicaoTecnicaOrcamento />} />
          <Route path="orcamentos/:id/avaliacao-tecnica" element={<AvaliacaoTecnicaOrcamento />} />
          <Route path="orcamentos/:id/precificacao" element={ <PrecificacaoOrcamento />} />
          <Route path="orcamentos/novo3" element={<CriarOrc3 />} />
          <Route path="orcamentos/novo4" element={<CriarOrc4 />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}