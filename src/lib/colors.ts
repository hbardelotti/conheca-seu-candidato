// Cor determinística por candidato (mesma ideia do protótipo de alta
// fidelidade, que fixava uma cor por pessoa) — aqui derivada do CPF para
// funcionar com qualquer dataset (fictício ou real), sem precisar de uma
// coluna de cor no banco.
const PALETA = ["#1F3B60", "#8A5A2B", "#1E7145", "#5B4B8A", "#2B5FA8", "#B4772E", "#8A2B4A", "#2B6E7A"];

export function corPorCpf(cpf: string): string {
  // FNV-1a — boa dispersão mesmo para strings quase idênticas (CPFs fictícios
  // sequenciais como "000.000.001-01", "000.000.002-02" ...).
  let h = 0x811c9dc5;
  for (let i = 0; i < cpf.length; i++) {
    h ^= cpf.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return PALETA[Math.abs(h) % PALETA.length];
}
