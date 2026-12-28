export type CandidatoResumo = {
  cpf: string;
  nome: string;
  urna: string;
  cargo: string;
  uf: string;
  partido: string;
  nmPartido: string;
  numero: string;
  situacao: string;
  anoMaisRecente: number;
  patrimonioMaisRecente: number;
};

export type EleicaoDetalhe = {
  sqCandidato: string;
  ano: number;
  cargo: string;
  uf: string;
  partido: string;
  nmPartido: string;
  numero: string;
  situacaoCandidatura: string;
  situacaoTotalizacao: string;
  totalPatrimonio: number;
  totalReceitas: number;
  totalDespesas: number;
  bens: Array<{ id: string; descricaoTipo: string; descricao: string; valor: number; data: string | null }>;
  receitas: Array<{ id: string; fonte: string; doador: string | null; valor: number; data: string | null }>;
  despesas: Array<{ id: string; tipo: string; fornecedor: string | null; valor: number; data: string | null }>;
};

export type CandidatoDetalhe = {
  cpf: string;
  nome: string;
  genero: string | null;
  grauInstrucao: string | null;
  ocupacao: string | null;
  nascimento: string | null;
  eleicoes: EleicaoDetalhe[];
};

export type Filtros = {
  q?: string;
  cargo?: string;
  uf?: string;
  partido?: string;
  ano?: string;
};
