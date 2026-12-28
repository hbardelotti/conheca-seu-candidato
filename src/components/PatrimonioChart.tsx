"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmtMoneyShort } from "@/lib/format";

export function PatrimonioChart({ dados }: { dados: { ano: number; valor: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={dados} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="corPatrimonio" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1F3B60" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#1F3B60" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#D7E1EC" vertical={false} />
        <XAxis dataKey="ano" tick={{ fill: "#57697E", fontSize: 12.5 }} axisLine={{ stroke: "#D7E1EC" }} tickLine={false} />
        <YAxis
          tick={{ fill: "#57697E", fontSize: 12.5 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => fmtMoneyShort(v)}
          width={70}
        />
        <Tooltip
          formatter={(v: number) => fmtMoneyShort(v)}
          labelFormatter={(l) => `Eleição de ${l}`}
          contentStyle={{ border: "1px solid #D7E1EC", borderRadius: 10, fontSize: 13 }}
        />
        <Area type="monotone" dataKey="valor" stroke="#1F3B60" strokeWidth={2.5} fill="url(#corPatrimonio)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
