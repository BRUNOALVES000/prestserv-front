export function formatarData(valor) {
  if (!valor) {
    return "-";
  }

  /*
   * Evita deslocamento de fuso para campos
   * DateField recebidos como YYYY-MM-DD.
   */
  const dataSomente = /^\d{4}-\d{2}-\d{2}$/.test(valor);

  if (dataSomente) {
    const [ano, mes, dia] = valor.split("-");

    return `${dia}/${mes}/${ano}`;
  }

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return valor;
  }

  return new Intl.DateTimeFormat("pt-BR").format(data);
}

export function formatarDataHora(valor) {
  if (!valor) {
    return "-";
  }

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return valor;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(data);
}

export function formatarValor(valor) {
  if (valor === null || valor === undefined || valor === "") {
    return "-";
  }

  const valorNumerico = Number(valor);

  if (Number.isNaN(valorNumerico)) {
    return "-";
  }

  return valorNumerico.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatarQuantidade(valor) {
  if (valor === null || valor === undefined || valor === "") {
    return "-";
  }

  const valorNumerico = Number(valor);

  if (Number.isNaN(valorNumerico)) {
    return valor;
  }

  return valorNumerico.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

/*
 * Data de hoje no fuso do navegador, no formato dos campos de data
 * (YYYY-MM-DD).
 */
export function obterDataAtualLocal() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

/*
 * Texto sem acentos e em maiúsculas, para a busca das listas não
 * diferenciar "João" de "joao".
 */
export function normalizarTextoComparacao(valor) {
  return String(valor || "")
    .trim()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase();
}

/*
 * Duração em horas e minutos a partir de um total de segundos, como
 * "1 h 5 min". Os segundos que não completam um minuto são descartados.
 */
export function formatarDuracao(segundos) {
  if (segundos === null || segundos === undefined || segundos === "") {
    return "-";
  }

  const totalSegundos = Number(segundos);

  if (Number.isNaN(totalSegundos) || totalSegundos < 0) {
    return "-";
  }

  if (totalSegundos < 60) {
    return "menos de 1 min";
  }

  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);

  if (horas === 0) {
    return `${minutos} min`;
  }

  return minutos === 0 ? `${horas} h` : `${horas} h ${minutos} min`;
}

/*
 * Endereço de execução numa linha, a partir dos campos que o orçamento
 * guarda ao sair do rascunho e que a ordem de serviço também traz.
 */
export function formatarEnderecoExecucao(registro) {
  if (!registro) {
    return "-";
  }

  const cidadeEstado =
    registro.cidade_execucao && registro.estado_execucao
      ? `${registro.cidade_execucao}/${registro.estado_execucao}`
      : registro.cidade_execucao || registro.estado_execucao || "";

  return (
    [
      registro.logradouro_execucao,
      registro.numero_execucao ? `Nº ${registro.numero_execucao}` : "",
      registro.complemento_execucao,
      registro.bairro_execucao ? `Bairro: ${registro.bairro_execucao}` : "",
      cidadeEstado,
      registro.cep_execucao ? `CEP: ${formatarCep(registro.cep_execucao)}` : "",
    ]
      .filter(Boolean)
      .join(", ") || "-"
  );
}

/*
 * Só os dígitos de um documento, telefone ou CEP.
 */
function obterDigitos(valor) {
  return String(valor).replace(/\D/g, "");
}

/*
 * CPF (000.000.000-00) ou CNPJ (00.000.000/0000-00), pela quantidade de
 * dígitos, como no PDF da proposta. Com outra quantidade, o valor aparece
 * como veio.
 */
export function formatarDocumento(valor) {
  if (!valor) {
    return "-";
  }

  const digitos = obterDigitos(valor);

  if (digitos.length === 11) {
    return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  }

  if (digitos.length === 14) {
    return digitos.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  }

  return valor;
}

/*
 * Telefone com o DDD entre parênteses: (62) 90000-0000 com 11 dígitos e
 * (62) 3000-0000 com 10, como no PDF da proposta. Com outra quantidade, o
 * valor aparece como veio.
 */
export function formatarTelefone(valor) {
  if (!valor) {
    return "-";
  }

  const digitos = obterDigitos(valor);

  if (digitos.length === 11) {
    return digitos.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  }

  if (digitos.length === 10) {
    return digitos.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  }

  return valor;
}

/*
 * CEP com o hífen (76380-000), como no PDF da proposta. Com outra quantidade
 * de dígitos, o valor aparece como veio.
 */
export function formatarCep(valor) {
  if (!valor) {
    return "-";
  }

  const digitos = obterDigitos(valor);

  if (digitos.length === 8) {
    return digitos.replace(/(\d{5})(\d{3})/, "$1-$2");
  }

  return valor;
}

/*
 * Se o telefone contém o termo da busca, comparando só os dígitos, porque a
 * API guarda o telefone sem a máscara. O termo só é comparado quando tem
 * dígitos e, além deles, só os sinais da máscara, como "(62) 9".
 */
export function telefoneContemBusca(telefone, termoBusca) {
  const termo = String(termoBusca || "");
  const digitosBusca = obterDigitos(termo);

  if (!digitosBusca || !/^[\d\s()-]+$/.test(termo)) {
    return false;
  }

  return obterDigitos(telefone || "").includes(digitosBusca);
}

const NOMES_MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/*
 * Percentual com duas casas, como "66,67%", a partir do texto da API.
 */
export function formatarPercentual(valor) {
  const texto = formatarValor(valor);

  return texto === "-" ? "-" : `${texto}%`;
}

/*
 * Mês por extenso, como "novembro de 2026", a partir de AAAA-MM ou de uma
 * data AAAA-MM-DD.
 */
export function formatarMesAno(valor) {
  const [ano, mes] = String(valor || "").split("-");
  const nome = NOMES_MESES[Number(mes) - 1];

  return ano && nome ? `${nome} de ${ano}` : "-";
}

/*
 * Mês abreviado, com o ano em dois dígitos, como "jun/26", para o eixo dos
 * gráficos.
 */
export function formatarMesCurto(valor) {
  const [ano, mes] = String(valor || "").split("-");
  const nome = NOMES_MESES[Number(mes) - 1];

  return ano && nome ? `${nome.slice(0, 3)}/${ano.slice(-2)}` : "-";
}
