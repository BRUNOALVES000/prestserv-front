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
