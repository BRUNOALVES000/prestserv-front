import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { obterMensagemErro } from "../utils/mensagensErro";

export default function Login() {
  const { autenticado, realizarLogin } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(false);

  if (autenticado) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    try {
      await realizarLogin(username, password);
      navigate("/", { replace: true });
    } catch (error) {
      const statusUsuario = error.response?.data?.status_usuario?.[0];

      if (statusUsuario === "ALTERAR_SENHA_PENDENTE") {
        const usernamePendente = error.response.data.username?.[0] || username;

        navigate("/redefinir-senha", {
          replace: true,
          state: {
            username: usernamePendente,
            senhaAtual: password,
          },
        });

        return;
      }

      let mensagem = "Ocorreu um erro inesperado.";

      if(!error.response) {
        mensagem = "Servidor inacessível. Verifique sua conexão.";
      } else if (error.response.status === 401) {
        mensagem = "Usuário ou senha incorretos. Verifique suas credenciais.";
      } else if (error.response.status === 400 && error.response.data?.detail) {
        /*
         * Só este erro mostra o texto da API: ele vem depois de o usuário e a
         * senha serem validados e informa o estado da conta, como o
         * colaborador inativo. Os outros ficam genéricos, para não revelar se
         * a conta existe.
         */
        mensagem = obterMensagemErro(error, mensagem);
      } else if (error.response.status >= 500) {
        mensagem = "Sistema instável. Tente novamente mais tarde.";
      }

      setErro(mensagem);
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-8 space-y-8 border border-gray-100">

        <div className="flex flex-col items-center mt-6">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-20">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437 1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008Z" />
          </svg>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Prest<span className="text-blue-600">Serv</span>
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Informe suas credenciais.
          </p>
        </div>

        {erro && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm"> {/* animate-pulse */}
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6 text-red-600">
                  <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003ZM12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Zm0 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-bold text-red-800">Falha na autenticação</h3>
                <p className="mt-1 text-sm text-red-700">{erro}</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-semibold text-gray-700 mb-1">
              Usuário
            </label>
            <input
              id="username"
              name="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="joao.tecnico@example.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1">
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="********"
              required
            />
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="w-full px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {carregando ? "Autenticando..." : "Entrar"}
          </button>
        </form>

      </div>
    </div>
  );
}