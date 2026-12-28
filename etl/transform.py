#!/usr/bin/env python3
"""
Lê os CSVs oficiais do TSE já baixados por etl/download_tse.py, limpa e junta
os dados por candidato (SQ_CANDIDATO) e grava tudo em db/dev.db — o MESMO
arquivo SQLite (mesmo schema, ver db/schema.sql) que a aplicação Next.js lê
em produção/desenvolvimento. Ou seja: depois de rodar este script, o app já
está servindo dados reais, sem passo de importação adicional.

Uso:
    python3 etl/transform.py --ano 2024
    python3 etl/transform.py --ano 2024 --uf SP        # mais rápido para testar
    python3 etl/transform.py --ano 2024 --limite 500    # limita nº de candidatos (teste rápido)

Pré-requisito: pandas (pip install pandas --break-system-packages, se necessário).

IMPORTANTE sobre nomes de coluna: o TSE ocasionalmente renomeia ou adiciona
colunas entre eleições. Este script tenta várias variações conhecidas de
nome (ver *_ALIASES abaixo) e AVISA no terminal quando não encontra uma
coluna esperada. Se isso acontecer, abra o arquivo "leiame*.pdf" que vem
dentro do .zip baixado e ajuste a lista de aliases correspondente — é o
mesmo cuidado descrito na Seção 7 (observação) do documento de especificação.
"""
import argparse
import glob
import os
import sqlite3
import sys
from pathlib import Path

try:
    import pandas as pd
except ImportError:
    print("Este script precisa do pandas: pip install pandas --break-system-packages", file=sys.stderr)
    sys.exit(1)

ROOT = Path(__file__).parent
RAW_DIR = ROOT / "raw"
DB_PATH = ROOT.parent / "db" / "dev.db"
SCHEMA_PATH = ROOT.parent / "db" / "schema.sql"

# Aliases conhecidos por coluna lógica — o script usa o primeiro que existir no CSV.
CAND_ALIASES = {
    "sq_candidato": ["SQ_CANDIDATO"],
    "cpf": ["NR_CPF_CANDIDATO"],
    "nome": ["NM_CANDIDATO"],
    "urna": ["NM_URNA_CANDIDATO"],
    "numero": ["NR_CANDIDATO"],
    "cargo": ["DS_CARGO"],
    "uf": ["SG_UF"],
    "partido": ["SG_PARTIDO"],
    "nm_partido": ["NM_PARTIDO"],
    "situacao_cand": ["DS_SITUACAO_CANDIDATURA"],
    "situacao_tot": ["DS_SIT_TOT_TURNO"],
    "ano": ["ANO_ELEICAO"],
    "turno": ["NR_TURNO"],
    "nascimento": ["DT_NASCIMENTO"],
    "genero": ["DS_GENERO"],
    "grau_instrucao": ["DS_GRAU_INSTRUCAO"],
    "ocupacao": ["DS_OCUPACAO"],
    "descricao_eleicao": ["DS_ELEICAO", "NM_TIPO_ELEICAO"],
    "data_eleicao": ["DT_ELEICAO"],
}

BEM_ALIASES = {
    "sq_candidato": ["SQ_CANDIDATO"],
    "ordem": ["NR_ORDEM_BEM_CANDIDATO", "NR_ORDEM_CANDIDATO"],
    "codigo_tipo": ["CD_TIPO_BEM_CANDIDATO"],
    "desc_tipo": ["DS_TIPO_BEM_CANDIDATO"],
    "descricao": ["DS_BEM_CANDIDATO"],
    "valor": ["VR_BEM_CANDIDATO"],
    "data": ["DT_ULTIMA_ATUALIZACAO", "DT_REGISTRO", "DT_ATUALIZACAO"],
}

RECEITA_ALIASES = {
    "sq_candidato": ["SQ_CANDIDATO"],
    "data": ["DT_RECEITA"],
    "valor": ["VR_RECEITA"],
    "fonte": ["DS_FONTE_RECEITA", "DS_ORIGEM_RECEITA", "DS_ESPECIE_RECEITA"],
    "doador": ["NM_DOADOR_ORIGINARIO", "NM_DOADOR"],
}

DESPESA_ALIASES = {
    "sq_candidato": ["SQ_CANDIDATO"],
    "data": ["DT_DESPESA"],
    "valor": ["VR_DESPESA", "VR_PAGAMENTO", "VR_DESPESA_CONTRATADA"],
    "tipo": ["DS_TIPO_DESPESA", "DS_ORIGEM_DESPESA"],
    "fornecedor": ["NM_FORNECEDOR"],
}


def read_csvs(pattern: str, uf: str | None) -> pd.DataFrame:
    files = sorted(glob.glob(pattern, recursive=True))
    if uf:
        files = [f for f in files if f"_{uf.upper()}." in f.upper() or f"_{uf.upper()}_" in f.upper()]
    if not files:
        print(f"  AVISO: nenhum arquivo encontrado para o padrão {pattern}", file=sys.stderr)
        return pd.DataFrame()
    frames = []
    for f in files:
        try:
            df = pd.read_csv(f, sep=";", encoding="latin1", low_memory=False, dtype=str)
        except Exception as e:
            print(f"  AVISO: falha ao ler {f}: {e}", file=sys.stderr)
            continue
        frames.append(df)
    if not frames:
        return pd.DataFrame()
    return pd.concat(frames, ignore_index=True)


def pick_column(df: pd.DataFrame, aliases: list[str]) -> str | None:
    for a in aliases:
        if a in df.columns:
            return a
    return None


def remap(df: pd.DataFrame, alias_map: dict[str, list[str]], label: str) -> pd.DataFrame:
    if df.empty:
        return df
    out = pd.DataFrame()
    for logical, aliases in alias_map.items():
        col = pick_column(df, aliases)
        if col is None:
            print(f"  AVISO [{label}]: nenhuma coluna encontrada para '{logical}' (tentado: {aliases})", file=sys.stderr)
            out[logical] = None
        else:
            out[logical] = df[col]
    return out


def to_float_brl(series: pd.Series) -> pd.Series:
    # Números do TSE vêm como "1234,56" (vírgula decimal).
    return pd.to_numeric(series.astype(str).str.replace(".", "", regex=False).str.replace(",", ".", regex=False), errors="coerce").fillna(0.0)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--ano", type=int, default=2024)
    parser.add_argument("--uf", type=str, default=None, help="Filtra por UF (ex.: SP) para testes rápidos")
    parser.add_argument("--limite", type=int, default=None, help="Limita nº de candidatos processados (teste)")
    args = parser.parse_args()

    base = RAW_DIR / str(args.ano) / "extracted"
    if not base.exists():
        print(f"Diretório não encontrado: {base}\nRode antes: python3 etl/download_tse.py --ano {args.ano}", file=sys.stderr)
        sys.exit(1)

    print(f"Lendo CSVs de {base} ...")
    cand_raw = read_csvs(str(base / "candidatos" / "**" / "consulta_cand_*.csv"), args.uf)
    bem_raw = read_csvs(str(base / "bens" / "**" / "bem_candidato_*.csv"), args.uf)
    receita_raw = read_csvs(str(base / "contas" / "**" / "receitas_candidatos_*.csv"), args.uf)
    despesa_raw = read_csvs(str(base / "contas" / "**" / "despesas_*candidatos_*.csv"), args.uf)

    if cand_raw.empty:
        print("Nenhum dado de candidatos encontrado — abortando.", file=sys.stderr)
        sys.exit(1)

    cand = remap(cand_raw, CAND_ALIASES, "candidatos")
    bem = remap(bem_raw, BEM_ALIASES, "bens")
    receita = remap(receita_raw, RECEITA_ALIASES, "receitas")
    despesa = remap(despesa_raw, DESPESA_ALIASES, "despesas")

    if args.limite:
        sqs = cand["sq_candidato"].dropna().unique()[: args.limite]
        cand = cand[cand["sq_candidato"].isin(sqs)]
        if not bem.empty:
            bem = bem[bem["sq_candidato"].isin(sqs)]
        if not receita.empty:
            receita = receita[receita["sq_candidato"].isin(sqs)]
        if not despesa.empty:
            despesa = despesa[despesa["sq_candidato"].isin(sqs)]

    for col in ["valor"]:
        if col in bem.columns:
            bem[col] = to_float_brl(bem[col])
        if col in receita.columns:
            receita[col] = to_float_brl(receita[col])
        if col in despesa.columns:
            despesa[col] = to_float_brl(despesa[col])

    print(f"  candidatos: {len(cand)} linhas | bens: {len(bem)} | receitas: {len(receita)} | despesas: {len(despesa)}")

    print(f"\nGravando em {DB_PATH} ...")
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    cur = conn.cursor()

    # PESSOA + PARTIDO + ELEICAO + CANDIDATURA
    pessoas = cand.drop_duplicates("cpf")[["cpf", "nome", "nascimento", "genero", "grau_instrucao", "ocupacao"]]
    cur.executemany(
        "INSERT OR IGNORE INTO pessoa (nr_cpf_candidato, nm_candidato, dt_nascimento, ds_genero, ds_grau_instrucao, ds_ocupacao) VALUES (?,?,?,?,?,?)",
        pessoas.itertuples(index=False, name=None),
    )

    partidos = cand.drop_duplicates("partido")[["partido", "nm_partido"]].dropna(subset=["partido"])
    cur.executemany(
        "INSERT OR IGNORE INTO partido (sg_partido, nm_partido) VALUES (?,?)",
        partidos.itertuples(index=False, name=None),
    )

    eleicoes = cand.drop_duplicates(["ano", "turno"])[["ano", "turno", "descricao_eleicao", "data_eleicao", "uf"]]
    cur.executemany(
        "INSERT OR IGNORE INTO eleicao (ano_eleicao, nr_turno, ds_eleicao, dt_eleicao, sg_uf) VALUES (?,?,?,?,?)",
        eleicoes.itertuples(index=False, name=None),
    )

    candidaturas = cand[
        ["sq_candidato", "cpf", "ano", "turno", "partido", "urna", "numero", "cargo", "uf", "situacao_cand", "situacao_tot"]
    ]
    cur.executemany(
        """INSERT OR REPLACE INTO candidatura
           (sq_candidato, nr_cpf_candidato, ano_eleicao, nr_turno, sg_partido, nm_urna_candidato,
            nr_candidato, ds_cargo, sg_uf, ds_situacao_candidatura, ds_sit_tot_turno)
           VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
        candidaturas.itertuples(index=False, name=None),
    )

    if not bem.empty:
        bem = bem.dropna(subset=["sq_candidato"])
        bem["id"] = bem["sq_candidato"].astype(str) + "-bem-" + bem["ordem"].astype(str)
        cur.executemany(
            "INSERT OR REPLACE INTO bem (id, sq_candidato, nr_ordem_bem_candidato, cd_tipo_bem_candidato, ds_tipo_bem_candidato, ds_bem_candidato, dt_registro, vr_bem_candidato) VALUES (?,?,?,?,?,?,?,?)",
            bem[["id", "sq_candidato", "ordem", "codigo_tipo", "desc_tipo", "descricao", "data", "valor"]].itertuples(index=False, name=None),
        )

    if not receita.empty:
        receita = receita.dropna(subset=["sq_candidato"]).reset_index(drop=True)
        receita["id"] = receita["sq_candidato"].astype(str) + "-rec-" + receita.index.astype(str)
        cur.executemany(
            "INSERT OR REPLACE INTO receita (sq_receita, sq_candidato, dt_receita, vr_receita, ds_fonte_receita, nm_doador) VALUES (?,?,?,?,?,?)",
            receita[["id", "sq_candidato", "data", "valor", "fonte", "doador"]].itertuples(index=False, name=None),
        )

    if not despesa.empty:
        despesa = despesa.dropna(subset=["sq_candidato"]).reset_index(drop=True)
        despesa["id"] = despesa["sq_candidato"].astype(str) + "-desp-" + despesa.index.astype(str)
        cur.executemany(
            "INSERT OR REPLACE INTO despesa (sq_despesa, sq_candidato, dt_despesa, vr_despesa, ds_tipo_despesa, nm_fornecedor) VALUES (?,?,?,?,?,?)",
            despesa[["id", "sq_candidato", "data", "valor", "tipo", "fornecedor"]].itertuples(index=False, name=None),
        )

    conn.commit()
    conn.close()
    print(f"\nOK — dados reais de {args.ano} gravados em {DB_PATH}.")
    print("A aplicação Next.js já pode ser iniciada normalmente (npm run dev).")


if __name__ == "__main__":
    main()
