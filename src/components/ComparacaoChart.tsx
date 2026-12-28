"use client";

import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtMoneyShort } from "@/lib/format";

export function ComparacaoChart({
  dados,
  nomeA,
  nomeB,
  corA,
  corB,
}: {
  dados: Array<{ ano: number; a: number | null; b: number | null }>;
  nomeA: string;
  nomeB: string;
  corA: string;
  corB: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={dados} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#D7E1EC" vertical={false} />
        <XAxis dataKey="ano" tick={{ fill: "#57697E", fontSize: 12.5 }} axisLine={{ stroke: "#D7E1EC" }} tickLine={false} />
        <YAxis
          tick={{ fill: "#57697E", fontSize: 12.5 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => fmtMoneyShort(v)}
          width={70}
        />
        <Tooltip formatter={(v: number) => fmtMoneyShort(v)} labelFormatter={(l) => `Eleição de ${l}`} contentStyle={{ border: "1px solid #D7E1EC", borderRadius: 10, fontSize: 13 }} />
        <Legend wrapperStyle={{ fontSize: 12.5 }} />
        <Line type="monotone" dataKey="a" name={nomeA} stroke={corA} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
        <Line type="monotone" dataKey="b" name={nomeB} stroke={corB} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
      </LineChart>
    </ResponsiveContainer>
  );
}
