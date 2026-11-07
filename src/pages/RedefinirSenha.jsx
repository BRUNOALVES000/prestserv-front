import { useState } from "react"
import { Navigate, useLocation, useNavigate } from "react-router-dom"
import { redefinirSenhaPendente } from "../api/auth"
import { useAuth } from "../contexts/AuthContext"
import { ehTempoEsgotado } from "../utils/mensagensErro";

/*
 * A troca pode ter sido gravada mesmo sem a resposta chegar a tempo. Nesse
 * caso, uma nova tentativa com a senha provisória seria recusada.
 */
const MENSAGEM_TEMPO_ESGOTADO =
  "O servidor demorou para responder, e a senha pode ter sido alterada. Volte para o login e entre com a senha nova. Se não conseguir, entre com a senha provisória para refazer a troca.";

export default function RedefinirSenha() {
  const { autenticado } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const username = location.state?.username || "";
  const senhaAtual = location.state?.senhaAtual || "";

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState("");
  const [erro, setErro] = useState(null);
  const [sucesso, setSucesso] = useState(false);
  const [carregando, setCarregando] = useState(false);

  if (autenticado) {
    return <Navigate to="/" replace />;
  }

  if (!username || !senhaAtual) {
    return <Navigate to="/login" replace />;
  }

  const extrairMensagemErro = (error) => {
    if (!error.response) {
      return ehTempoEsgotado(error)
        ? MENSAGEM_TEMPO_ESGOTADO
        : "Servidor inacessível. Verifique sua conexão.";
    }

    const dados = error.response.data;

    if (dados?.nova_senha) {
      return dados.nova_senha[0];
    }

    if (dados?.confirmar_nova_senha) {
      return dados.confirmar_nova_senha[0]
    }

    if (dados?.senha_atual) {
      return dados.senha_atual[0];
    }

    if (dados?.detail) {
      return Array.isArray(dados.detail) ? dados.detail[0] : dados.detail;
    }

    if (error.response.status >= 500) {
      return "Sistema instável. Tente novamente mais tarde.";
    }

    return "Não foi possível redefinir a senha.";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(null);

    if (novaSenha !== confirmarNovaSenha) {
      setErro("As senhas não conferem.");
      return;
    }

    setCarregando(true);

    try {
      await redefinirSenhaPendente({
        username,
        senha_atual: senhaAtual,
        nova_senha: novaSenha,
        confirmar_nova_senha: confirmarNovaSenha,
      });

      setSucesso(true);

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 2000);
    } catch (error) {
      setErro(extrairMensagemErro(error));
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-4 space-y-2 my-2 border border-gray-100">
        <div className="flex flex-col items-center mt-6">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-20">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437 1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008Z" />
          </svg>

          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Prest<span className="text-blue-600">Serv</span>
          </h2>

          <p className="text-sm text-gray-500 mt-2 text-center">
            Primeiro acesso identificado.<br />
            Defina sua nova senha definitiva.
          </p>
        </div>

        {erro && !sucesso && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm">
            <h3 className="text-sm font-bold text-red-800">Atenção</h3>
            <p className="mt-1 text-sm text-red-700">{erro}</p>
          </div>
        )}

        {sucesso && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md shadow-sm">
            <h3 className="text-sm font-bold text-green-800">Senha alterada!</h3>
            <p className="mt-1 text-sm text-green-700">
              Redirecionando para o login...
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Usuário
            </label>
            <input
              type="text"
              value={username}
              disabled
              className="w-full border border-gray-200 bg-gray-50 text-gray-500 rounded-lg px-4 py-2 text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="novaSenha" className="block text-sm font-semibold text-gray-700 mb-1">
              Nova senha
            </label>
            <input
              id="novaSenha"
              name="novaSenha"
              type="password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              autoComplete="new-password"
              className="w-full border border-gray-300 text-sm rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="********"
              required
              disabled={sucesso}
            />
          </div>

          <div>
            <label htmlFor="confirmarNovaSenha" className="block text-sm font-semibold text-gray-700 mb-1">
              Confirmar nova senha
            </label>
            <input
              id="confirmarNovaSenha"
              name="confirmarNovaSenha"
              type="password"
              value={confirmarNovaSenha}
              onChange={(e) => setConfirmarNovaSenha(e.target.value)}
              autoComplete="new-password"
              className="w-full border border-gray-300 text-sm rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="********"
              required
              disabled={sucesso}
            />
          </div>

          <button
            type="submit"
            disabled={carregando || sucesso}
            className="w-full px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {carregando ? "Salvando..." : "Redefinir senha"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/login", { replace: true })}
            disabled={carregando || sucesso}
            className="w-full px-2 py-2.5 bg-gray-200 text-gray-600 font-medium rounded-lg text-sm hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            Voltar para login
          </button>
        </form>
      </div>
    </div>
  )
}
