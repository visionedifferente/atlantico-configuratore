#!/usr/bin/env python3
"""
Immagini per la landing in Readymag, ricavate dalle pagine di stampa (assets/pagine).

    python3 strumenti/kit_immagini.py

Scrive assets/immagini/*.svg e, con QuickLook di macOS, i PNG a 2400 px.
Si rilancia dopo strumenti/pdf_in_svg.py, se cambiano i file di stampa.
"""
import os, re, subprocess, shutil, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SITO = os.path.dirname(HERE)
PAG = os.path.join(SITO, "assets", "pagine")
OUT = os.path.join(SITO, "assets", "immagini")
CARTA = {"bianca": "#f7f6f2", "gialla": "#f1d97a", "guida": "#f7f6f2"}
FONDO = "#e8e6e1"                       # lo stesso fondo dello sfoglio nel configuratore

def interno(nome):
    s = open(os.path.join(PAG, nome)).read()
    return re.sub(r"^<svg[^>]*>|</svg>\s*$", "", s.strip())

def svg(w, h, corpo):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %g %g">'
            '<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/>'
            '<stop offset="1" stop-color="#000" stop-opacity=".10"/></linearGradient>'
            '<linearGradient id="d" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".10"/>'
            '<stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>'
            '<linearGradient id="luc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".78"/>'
            '<stop offset=".5" stop-color="#fbfbf8" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity=".74"/></linearGradient>'
            '</defs>%s</svg>\n' % (w, h, corpo))

RAGGIO = 1.6                            # angoli dei fogli, in mm: solo resa a schermo, la stampa non cambia

def foglio(sx=RAGGIO, dx=RAGGIO):
    """contorno del foglio 100 × 140 con raggi diversi a sinistra e a destra (0 dalla parte della piega)"""
    return ("M%g 0H%gA%g %g 0 0 1 100 %gV%gA%g %g 0 0 1 %g 140H%gA%g %g 0 0 1 0 %gV%gA%g %g 0 0 1 %g 0Z"
            % (sx, 100 - dx, dx, dx, dx, 140 - dx, dx, dx, 100 - dx, sx, sx, sx, 140 - sx, sx, sx, sx, sx))

def pagina(x, y, carta, contenuto, sx=RAGGIO, dx=RAGGIO):
    return ('<g transform="translate(%g %g)"><path d="%s" fill="%s"/>%s</g>' % (x, y, foglio(sx, dx), carta, contenuto))

def doppia(carta, sx, dx, m=10):
    """doppia pagina aperta su fondo, con l'ombra della piega"""
    w, h = 200 + 2 * m, 140 + 2 * m
    corpo = ('<rect width="%g" height="%g" fill="%s"/>' % (w, h, FONDO) +
             pagina(m, m, CARTA[carta], interno(sx), dx=0) + pagina(m + 100, m, CARTA[carta], interno(dx), sx=0) +
             '<rect x="%g" y="%g" width="6" height="140" fill="url(#g)"/>' % (m + 94, m) +
             '<rect x="%g" y="%g" width="6" height="140" fill="url(#d)"/>' % (m + 100, m))
    return svg(w, h, corpo)

def singola(carta, nome, m=10):
    w, h = 100 + 2 * m, 140 + 2 * m
    return svg(w, h, '<rect width="%g" height="%g" fill="%s"/>' % (w, h, FONDO) + pagina(m, m, CARTA[carta], interno(nome)))

def lucido(m=10):
    """il lucido è carta nuda: lo mostro appoggiato su una pagina bianca, spostato, per far vedere la trasparenza"""
    w, h = 200 + 2 * m, 140 + 2 * m
    corpo = ('<rect width="%g" height="%g" fill="%s"/>' % (w, h, FONDO) +
             pagina(m, m, CARTA["bianca"], interno("bianca-02.svg"), dx=0) + pagina(m + 100, m, CARTA["bianca"], interno("bianca-01.svg"), sx=0) +
             '<rect x="%g" y="%g" width="6" height="140" fill="url(#g)"/>' % (m + 94, m) +
             '<rect x="%g" y="%g" width="6" height="140" fill="url(#d)"/>' % (m + 100, m) +
             # foglio di lucido sulla pagina destra, leggermente ruotato
             '<g transform="translate(%g %g) rotate(-3 50 70)"><rect width="100" height="140" rx="1.6" fill="url(#luc)" stroke="#d9d7d0" stroke-width=".25"/></g>' % (m + 104, m + 2))
    return svg(w, h, corpo)

LAVORI = {
    "doppia-bianca": lambda: doppia("bianca", "bianca-02.svg", "bianca-01.svg"),
    "doppia-gialla": lambda: doppia("gialla", "gialla-02.svg", "gialla-01.svg"),
    "lucido-su-bianca": lucido,
    "pagina-bianca": lambda: singola("bianca", "bianca-01.svg"),
    "guida-1": lambda: singola("guida", "guida-01.svg"),
    "guida-2-3": lambda: doppia("guida", "guida-02.svg", "guida-03.svg"),
    "guida-4": lambda: singola("guida", "guida-04.svg"),
}

def png(path_svg, lato=2400):
    """QuickLook disegna in un quadrato: poi si ritaglia alla proporzione dell'immagine"""
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', open(path_svg).read()).group(1).split()]
    w, h = vb[2], vb[3]
    tmp = tempfile.mkdtemp()
    subprocess.run(["qlmanage", "-t", "-s", str(lato), "-o", tmp, path_svg], check=True, capture_output=True)
    src = os.path.join(tmp, os.path.basename(path_svg) + ".png")
    pw, ph = (lato, round(lato * h / w)) if w >= h else (round(lato * w / h), lato)
    subprocess.run(["sips", "--cropToHeightWidth", str(ph), str(pw), src], check=True, capture_output=True)
    dst = path_svg[:-4] + ".png"
    shutil.move(src, dst); shutil.rmtree(tmp)
    return dst, pw, ph

def main():
    os.makedirs(OUT, exist_ok=True)
    for nome, fare in LAVORI.items():
        p = os.path.join(OUT, nome + ".svg")
        open(p, "w").write(fare())
        dst, w, h = png(p)
        print("%-18s %d × %d" % (nome, w, h))

if __name__ == "__main__":
    main()
