"""Gera de novo os dois PDFs do cardápio (cardapio.pdf e cardapio-a4.pdf) a partir de js/dados.js.

Como usar (na pasta do site):
    python3 -m http.server 8960          # em outro terminal, deixa o site no ar localmente
    python3 tools/gerar-pdfs.py          # cria cardapio.pdf e cardapio-a4.pdf na pasta do site

Precisa do Python com Playwright (pip install playwright; python -m playwright install chromium).
"""
import os
import sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('SITE_LOCAL', 'http://127.0.0.1:8960')
PASTA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FORMATOS = [
    ('cel', 'cardapio.pdf', 390, 780),
    ('a4', 'cardapio-a4.pdf', 1123, 794),
]


def main():
    so = sys.argv[1:] or [f[0] for f in FORMATOS]
    with sync_playwright() as p:
        nav = p.chromium.launch()
        for nome, arquivo, w, h in FORMATOS:
            if nome not in so:
                continue
            pg = nav.new_page(viewport={'width': w, 'height': h})
            pg.goto(f'{BASE}/tools/pdf-cardapio.html?f={nome}', wait_until='networkidle')
            pg.wait_for_selector('html[data-pronto]', timeout=30000)
            info = pg.evaluate('window.__pronto')
            if info['naPagina'] != info['itens'] or info['estouro']:
                sys.exit(f'{arquivo}: algo não coube (itens {info["naPagina"]}/{info["itens"]}, páginas cortadas {info["estouro"]})')
            pg.emulate_media(media='print')
            destino = os.path.join(PASTA, arquivo)
            pg.pdf(path=destino + '.tmp', width=f'{w}px', height=f'{h}px', print_background=True,
                   margin={'top': '0', 'right': '0', 'bottom': '0', 'left': '0'})
            os.replace(destino + '.tmp', destino)
            print(f'{arquivo}: {info["paginas"]} páginas, {info["itens"]} itens')
            pg.close()
        nav.close()


if __name__ == '__main__':
    main()
