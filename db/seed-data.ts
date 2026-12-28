// Dataset FICTÍCIO usado para popular o banco de demonstração.
//
// Os nomes, números de candidato e siglas partidárias abaixo são inventados
// (ver documento de especificação, Seção 2.3 e observação de Seção 7) — o
// objetivo é permitir demonstrar as telas e consultas do projeto sem atribuir
// dados financeiros reais a políticos reais antes que a etapa de ETL com
// dados oficiais do TSE seja executada (ver etl/README no diretório etl/).
//
// Este mesmo array alimentava o protótipo de alta fidelidade (hifi.html) —
// mantido aqui como fonte única para que protótipo e aplicação real fiquem
// consistentes.

export type EleicaoAno = {
  ano: number;
  patrimonio: number;
  receitas: number;
  despesas: number;
  situacao: string;
};

export type Candidato = {
  id: string;
  cpf: string;
  nome: string;
  urna: string;
  cargo: string;
  uf: string;
  partido: string;
  numero: string;
  genero: string;
  grauInstrucao: string;
  ocupacao: string;
  nascimento: string;
  eleicoes: EleicaoAno[];
};

export const PARTIDOS: Record<string, string> = {
  PRC: "Partido Republicano Cívico",
  ADT: "Aliança Democrática pelo Trabalho",
  MCB: "Movimento Cívico Brasileiro",
};

export const CANDIDATOS: Candidato[] = [
  {
    id: "fhn",
    cpf: "000.000.001-01",
    nome: "Fernanda Held Nogueira",
    urna: "FERNANDA HELD",
    cargo: "Deputada Federal",
    uf: "SP",
    partido: "PRC",
    numero: "22123",
    genero: "Feminino",
    grauInstrucao: "Superior completo",
    ocupacao: "Advogada",
    nascimento: "1978-04-12",
    eleicoes: [
      { ano: 2014, patrimonio: 280000, receitas: 410000, despesas: 395000, situacao: "Não eleita" },
      { ano: 2018, patrimonio: 520000, receitas: 780000, despesas: 742000, situacao: "Eleita" },
      { ano: 2022, patrimonio: 890000, receitas: 1150000, despesas: 1080000, situacao: "Eleita" },
    ],
  },
  {
    id: "tbm",
    cpf: "000.000.002-02",
    nome: "Thiago Barros Meireles",
    urna: "THIAGO MEIRELES",
    cargo: "Senador",
    uf: "MG",
    partido: "ADT",
    numero: "45210",
    genero: "Masculino",
    grauInstrucao: "Superior completo",
    ocupacao: "Empresário",
    nascimento: "1971-09-03",
    eleicoes: [
      { ano: 2014, patrimonio: 610000, receitas: 520000, despesas: 498000, situacao: "Não eleito" },
      { ano: 2018, patrimonio: 705000, receitas: 890000, despesas: 860000, situacao: "Não eleito" },
      { ano: 2022, patrimonio: 640000, receitas: 670000, despesas: 655000, situacao: "Não eleito" },
    ],
  },
  {
    id: "jpc",
    cpf: "000.000.003-03",
    nome: "Juliana Prado Camargo",
    urna: "JULIANA PRADO",
    cargo: "Governadora",
    uf: "RS",
    partido: "MCB",
    numero: "33150",
    genero: "Feminino",
    grauInstrucao: "Pós-graduação",
    ocupacao: "Médica",
    nascimento: "1969-01-27",
    eleicoes: [
      { ano: 2014, patrimonio: 1450000, receitas: 2100000, despesas: 1980000, situacao: "Não eleita" },
      { ano: 2018, patrimonio: 1980000, receitas: 3400000, despesas: 3150000, situacao: "Não eleita" },
      { ano: 2022, patrimonio: 2760000, receitas: 5200000, despesas: 4890000, situacao: "Eleita" },
    ],
  },
  {
    id: "evf",
    cpf: "000.000.004-04",
    nome: "Eduardo Vilela Franco",
    urna: "EDUARDO VILELA",
    cargo: "Deputado Estadual",
    uf: "BA",
    partido: "PRC",
    numero: "22456",
    genero: "Masculino",
    grauInstrucao: "Superior incompleto",
    ocupacao: "Comerciante",
    nascimento: "1985-06-19",
    eleicoes: [
      { ano: 2014, patrimonio: 190000, receitas: 120000, despesas: 115000, situacao: "Não eleito" },
      { ano: 2018, patrimonio: 225000, receitas: 180000, despesas: 176000, situacao: "Não eleito" },
      { ano: 2022, patrimonio: 260000, receitas: 210000, despesas: 205000, situacao: "Não eleito" },
    ],
  },
  {
    id: "car",
    cpf: "000.000.005-05",
    nome: "Camila Andrade Reis",
    urna: "CAMILA ANDRADE",
    cargo: "Prefeita",
    uf: "Campinas/SP",
    partido: "ADT",
    numero: "45001",
    genero: "Feminino",
    grauInstrucao: "Superior completo",
    ocupacao: "Professora",
    nascimento: "1980-11-08",
    eleicoes: [
      { ano: 2016, patrimonio: 410000, receitas: 350000, despesas: 330000, situacao: "Eleita" },
      { ano: 2020, patrimonio: 560000, receitas: 480000, despesas: 455000, situacao: "Eleita" },
      { ano: 2024, patrimonio: 730000, receitas: 610000, despesas: 580000, situacao: "Eleita" },
    ],
  },
  {
    id: "rna",
    cpf: "000.000.006-06",
    nome: "Rodrigo Nascimento Alves",
    urna: "RODRIGO ALVES",
    cargo: "Vereador",
    uf: "Curitiba/PR",
    partido: "MCB",
    numero: "33044",
    genero: "Masculino",
    grauInstrucao: "Ensino médio completo",
    ocupacao: "Servidor público",
    nascimento: "1990-02-14",
    eleicoes: [
      { ano: 2016, patrimonio: 95000, receitas: 60000, despesas: 57000, situacao: "Não eleito" },
      { ano: 2020, patrimonio: 110000, receitas: 85000, despesas: 81000, situacao: "Não eleito" },
      { ano: 2024, patrimonio: 102000, receitas: 70000, despesas: 68000, situacao: "Não eleito" },
    ],
  },
];
