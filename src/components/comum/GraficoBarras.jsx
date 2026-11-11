import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { CORES_GRAFICO } from "../../constants/graficos";

const TAMANHO_MAXIMO_ROTULO = 22;

const ESTILO_TICK = { fontSize: 12, fill: CORES_GRAFICO.texto };

const ESTILO_EIXO = { stroke: CORES_GRAFICO.borda };

/*
 * Corta os rótulos longos das categorias nas barras deitadas. O texto
 * inteiro continua no tooltip.
 */
function encurtarRotulo(valor) {
  const texto = String(valor ?? "");

  return texto.length > TAMANHO_MAXIMO_ROTULO
    ? `${texto.slice(0, TAMANHO_MAXIMO_ROTULO)}…`
    : texto;
}

/*
 * Gráfico de barras dos painéis e dos relatórios, num cartão, com uma barra
 * por série. Este é o único arquivo que importa o Recharts, para ele ficar
 * fora do arquivo principal.
 */
export default function GraficoBarras({
  dados,
  chaveCategoria,
  series,
  horizontal = false,
  altura = 260,
  larguraCategorias = 160,
}) {
  return (
    <div className="border border-gray-300 bg-white rounded-lg shadow-sm p-4">
      <ResponsiveContainer width="100%" height={altura}>
        <BarChart
          data={dados}
          layout={horizontal ? "vertical" : "horizontal"}
          margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={CORES_GRAFICO.grade} />

          {horizontal ? (
            <>
              <XAxis
                type="number"
                allowDecimals={false}
                tick={ESTILO_TICK}
                axisLine={ESTILO_EIXO}
                tickLine={false}
              />

              <YAxis
                type="category"
                dataKey={chaveCategoria}
                width={larguraCategorias}
                tickFormatter={encurtarRotulo}
                tick={ESTILO_TICK}
                axisLine={ESTILO_EIXO}
                tickLine={false}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey={chaveCategoria}
                tick={ESTILO_TICK}
                axisLine={ESTILO_EIXO}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={ESTILO_TICK}
                axisLine={ESTILO_EIXO}
                tickLine={false}
              />
            </>
          )}

          <Tooltip
            cursor={{ fill: CORES_GRAFICO.realce }}
            contentStyle={{
              borderColor: CORES_GRAFICO.borda,
              borderRadius: 8,
              fontSize: 12,
            }}
          />

          {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}

          {series.map((serie) => (
            <Bar
              key={serie.chave}
              dataKey={serie.chave}
              name={serie.nome}
              fill={serie.cor}
              maxBarSize={40}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
