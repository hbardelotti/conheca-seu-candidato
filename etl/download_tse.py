#!/usr/bin/env python3
"""
Baixa os arquivos oficiais do Portal de Dados Abertos do TSE necessários para
o projeto "Conheça seu Candidato".

IMPORTANTE — por que este script existe separado do ambiente de build:
o ambiente de nuvem usado para montar este projeto tem acesso de rede
restrito a um allowlist de domínios (registro npm, PyPI, etc.) e NÃO
consegue abrir conexão com dadosabertos.tse.jus.br nem cdn.tse.jus.br
(testado diretamente: ambos retornam bloqueio de gateway/CONNECT).
Rode este script na SUA máquina, com acesso normal à internet.

As URLs abaixo foram verificadas (conjuntos de dados "candidatos-2024" e
"prestacao-de-contas-eleitorais-2024" do Portal de Dados Abertos do TSE,
https://dadosabertos.tse.jus.br/). Para outros anos eleitorais, troque
"2024" pelo ano desejado nas URLs — o TSE mantém o mesmo padrão de nome de
arquivo para eleições anteriores (ex.: bem_candidato_2022.zip).

Uso:
    python3 etl/download_tse.py --ano 2024
    python3 etl/download_tse.py --ano 2022 --apenas candidatos
"""
import argparse
import os
import sys
import zipfile
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

BASE = "https://cdn.tse.jus.br/estatistica/sead/odsele"

RECURSOS = {
    "candidatos": f"{BASE}/consulta_cand/consulta_cand_{{ano}}.zip",
    "bens": f"{BASE}/bem_candidato/bem_candidato_{{ano}}.zip",
    "contas": f"{BASE}/prestacao_contas/prestacao_de_contas_eleitorais_candidatos_{{ano}}.zip",
}

RAW_DIR = Path(__file__).parent / "raw"


def baixar(url: str, destino: Path, timeout: int = 120) -> None:
    destino.parent.mkdir(parents=True, exist_ok=True)
    print(f"  -> baixando {url}")
    req = Request(url, headers={"User-Agent": "Mozilla/5.0 (ConhecaSeuCandidato-ETL)"})
    try:
        with urlopen(req, timeout=timeout) as resp, open(destino, "wb") as f:
            total = 0
            while True:
                chunk = resp.read(1024 * 256)
                if not chunk:
                    break
                f.write(chunk)
                total += len(chunk)
        print(f"     ok ({total / 1_000_000:.1f} MB) -> {destino}")
    except HTTPError as e:
        print(f"     ERRO HTTP {e.code} ao baixar {url}", file=sys.stderr)
        raise
    except URLError as e:
        print(f"     ERRO de rede ao baixar {url}: {e.reason}", file=sys.stderr)
        raise


def extrair(zip_path: Path, destino_dir: Path) -> None:
    destino_dir.mkdir(parents=True, exist_ok=True)
    print(f"  -> extraindo {zip_path.name}")
    with zipfile.ZipFile(zip_path) as z:
        z.extractall(destino_dir)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--ano", type=int, default=2024, help="Ano eleitoral (ex.: 2018, 2020, 2022, 2024)")
    parser.add_argument(
        "--apenas",
        choices=list(RECURSOS.keys()),
        help="Baixar apenas um recurso específico (padrão: todos)",
    )
    parser.add_argument("--manter-zip", action="store_true", help="Não apagar os .zip após extrair")
    args = parser.parse_args()

    ano_dir = RAW_DIR / str(args.ano)
    extraidos_dir = ano_dir / "extracted"

    alvos = [args.apenas] if args.apenas else list(RECURSOS.keys())

    print(f"Portal de Dados Abertos do TSE — baixando dados de {args.ano}")
    print(f"Destino: {ano_dir}\n")

    for nome in alvos:
        url = RECURSOS[nome].format(ano=args.ano)
        zip_path = ano_dir / f"{nome}_{args.ano}.zip"
        try:
            baixar(url, zip_path)
            extrair(zip_path, extraidos_dir / nome)
            if not args.manter_zip:
                zip_path.unlink()
        except (HTTPError, URLError) as e:
            print(
                f"\nFalha ao baixar '{nome}' para o ano {args.ano}.\n"
                f"Verifique se o ano existe para esse tipo de arquivo em "
                f"https://dadosabertos.tse.jus.br/dataset/candidatos-{args.ano} "
                f"e https://dadosabertos.tse.jus.br/dataset/prestacao-de-contas-eleitorais-{args.ano}\n",
                file=sys.stderr,
            )
            sys.exit(1)

    print(f"\nConcluído. Arquivos extraídos em: {extraidos_dir}")
    print("Próximo passo: python3 etl/transform.py --ano " + str(args.ano))


if __name__ == "__main__":
    main()
