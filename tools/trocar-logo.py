"""Troca a logo do site inteiro: com o "2027" embaixo ou sem ele.

    python3 tools/trocar-logo.py sem-2027   # volta para a logo normal (img/logo-sem-2027.png)
    python3 tools/trocar-logo.py com-2027   # usa a logo com 2027 (img/logo-2027.png)

Troca também a imagem que aparece quando o link é compartilhado (compartilhar-2.jpg / compartilhar-2027.jpg).
Depois, gere os PDFs do cardápio de novo (tools/gerar-pdfs.py) para eles acompanharem.
"""
import glob
import os
import re
import sys

PASTA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VERSOES = {
    'com-2027': ('logo-2027.png', '389', 'compartilhar-2027.jpg'),
    'sem-2027': ('logo-sem-2027.png', '325', 'compartilhar-2.jpg'),
}


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in VERSOES:
        sys.exit(__doc__)
    logo, altura, comp = VERSOES[sys.argv[1]]
    arquivos = glob.glob(os.path.join(PASTA, '*.html')) + [os.path.join(PASTA, 'tools', 'pdf-cardapio.html'),
                                                          os.path.join(PASTA, 'css', 'site.css')]
    mudou = 0
    for f in arquivos:
        s = open(f, encoding='utf-8').read()
        o = s
        s = re.sub(r'img/logo(?:-2027|-sem-2027)?\.png', 'img/' + logo, s)

        def tag(m):
            return re.sub(r'width="420" height="\d+"', f'width="420" height="{altura}"', m.group(0))
        s = re.sub(r'<img[^>]*src="img/' + re.escape(logo) + r'"[^>]*>', tag, s)
        s = re.sub(r'img/compartilhar-(?:2|2027)\.jpg', 'img/' + comp, s)
        if s != o:
            open(f, 'w', encoding='utf-8').write(s)
            mudou += 1
    print(f'logo: {logo} | imagem do link: {comp} | {mudou} arquivos alterados. Gere os PDFs de novo: python3 tools/gerar-pdfs.py')


if __name__ == '__main__':
    main()
