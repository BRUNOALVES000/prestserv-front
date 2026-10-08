import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

function obterTokenAcesso() {
  return localStorage.getItem("accessToken");
}

function obterTokenAtualizacao() {
  return localStorage.getItem("refreshToken");
}

function limparTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("usuario");
}

// Interceptor de saída - Injeta token
api.interceptors.request.use((config) => {
  const token = obterTokenAcesso();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor de resposta
let atualizandoToken = false;
let fila = [];

function resolverFila(erro, token = null) {
  fila.forEach((p) => (erro ? p.reject(erro) : p.resolve(token)));
  fila = [];
}

api.interceptors.response.use(
  (resposta) => resposta,

  async (erro) => {
    const requisicaoOriginal = erro.config;

    // Erro de rede, servidor inacessível
    if (!erro.response) return Promise.reject(erro);

    if (erro.response.status === 401 && requisicaoOriginal.url.includes("/autenticacao/token/")) {
      return Promise.reject(erro);
    }

    // Erro não é 401 não autorizado, e já solicitou atualização de refresh
    if (erro.response.status !== 401 || requisicaoOriginal._retry) {
      return Promise.reject(erro);
    }

    const tokenAtualizacao = obterTokenAtualizacao();

    // Se não tem refresh, redireciona para login
    if (!tokenAtualizacao) {
      limparTokens();
      window.location.replace("/login");
      return Promise.reject(erro);
    }

    // Se já está atualizando, entra na fila
    if (atualizandoToken) {
      return new Promise((resolve, reject) => {
        fila.push({ resolve, reject });
      }).then((token) => {
        requisicaoOriginal.headers.Authorization = `Bearer ${token}`;
        return api(requisicaoOriginal);
      });
    }

    // marcação de refresh na requisição
    requisicaoOriginal._retry = true;
    atualizandoToken = true;

    try {
      // Solicitação de novo token por refresh
      const respostaRefresh = await axios.post(
        `${API_URL}/autenticacao/token/refresh/`,
        { refresh: tokenAtualizacao },
        { timeout: 10000 }
      );

      // salvando novo token no localStorage
      const novoAcesso = respostaRefresh.data.access;
      localStorage.setItem("accessToken", novoAcesso);

      // Libera requisições em aguardo na fila
      resolverFila(null, novoAcesso);

      // Nova requisição com token atualizado
      requisicaoOriginal.headers.Authorization = `Bearer ${novoAcesso}`;
      return api(requisicaoOriginal);

    } catch (erroRefresh) {
      // refresh vencido
      resolverFila(erroRefresh, null);
      limparTokens();
      window.location.replace("/login");
      return Promise.reject(erroRefresh);

    } finally {
      atualizandoToken = false;
    }
  }
);