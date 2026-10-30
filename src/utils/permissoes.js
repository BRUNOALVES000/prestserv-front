/*
 * Diz se o usuário logado tem a permissão, pela lista que vem no login e no
 * meu perfil. A tela só esconde o que ele não pode usar; quem bloqueia de
 * fato é a API.
 */
export function temPermissao(usuario, permissao) {
  return (
    Array.isArray(usuario?.permissoes) &&
    usuario.permissoes.includes(permissao)
  );
}
