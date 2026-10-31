import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/*
 * Mensagem de sucesso que a tela anterior manda no state da navegação, como
 * depois de concluir a avaliação técnica. Depois de lida, ela sai do
 * histórico, para não voltar quando a página é atualizada.
 */
export function useMensagemNavegacao() {
  const location = useLocation();
  const navigate = useNavigate();

  const [mensagem, setMensagem] = useState(
    () => location.state?.mensagemSucesso ?? null,
  );

  useEffect(() => {
    if (location.state?.mensagemSucesso) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  return [mensagem, setMensagem];
}
