#!/usr/bin/env python3
"""
Icona del sito e immagine di anteprima per la condivisione (WhatsApp, Instagram, Facebook…).

    python3 strumenti/condivisione.py

Scrive assets/icona.svg, assets/icona-32.png, assets/icona-180.png (iPhone),
       assets/condivisione.svg e assets/condivisione.png (1200 × 630).
Usa le funzioni di kit_immagini.py (pagine di stampa e QuickLook).
"""
import os, re, sys, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit_immagini as K

ASSETS = os.path.join(K.SITO, "assets")
FONDO, INK, SOFT = "#f4f3f0", "#1c1c1b", "#6f6c67"

def taccuino(fondo=None):
    """il taccuino chiuso visto di fronte: piatto in cartone grigio e dorso in tela"""
    f = '<rect width="64" height="64" fill="%s"/>' % fondo if fondo else ""
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">%s'
            '<rect x="11" y="6" width="8" height="52" rx="1.5" fill="#3f3d3a"/>'
            '<rect x="17" y="6" width="36" height="52" rx="2" fill="#8f8a82"/>'
            '<rect x="22" y="49" width="13" height="2" rx="1" fill="#7d7871"/>'
            '</svg>\n' % f)

def cerchio(fondo=None):
    """il cerchio arancione di visionedifferente (favicon dello studio); su iPhone su fondo bianco"""
    if fondo:
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#ffffff"/>'
                '<circle cx="32" cy="32" r="24.3" fill="#ec6608"/></svg>\n')
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#ec6608"/></svg>\n'

# per ora l'icona è quella di visionedifferente; per tornare al taccuino: ICONA = taccuino
ICONA = cerchio

def condivisione():
    doppia = K.doppia("bianca", "bianca-02.svg", "bianca-01.svg")
    doppia = re.sub(r'^<svg xmlns="http://www.w3.org/2000/svg" viewBox="([^"]+)">',
                    r'<svg x="600" y="96" width="540" height="393" viewBox="\1">', doppia.strip())
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">'
            '<rect width="1200" height="630" fill="%s"/>' % FONDO +
            '<text x="72" y="270" font-family="Helvetica Neue, Helvetica, Arial" font-weight="500" font-size="112" letter-spacing="-4" fill="%s">atlantico</text>' % INK +
            '<text x="76" y="322" font-family="Menlo, monospace" font-size="24" fill="%s">taccuino a quaterni</text>' % SOFT +
            '<text x="74" y="420" font-family="Helvetica Neue, Helvetica, Arial" font-weight="500" font-size="36" fill="%s">Un taccuino che si compone.</text>' % INK +
            '<text x="76" y="560" font-family="Menlo, monospace" font-size="20" fill="%s">www.atlantico.visionedifferente.com</text>' % SOFT +
            doppia + '</svg>\n')

def scrivi(nome, testo):
    p = os.path.join(ASSETS, nome); open(p, "w").write(testo); return p

def main():
    scrivi("icona.svg", ICONA())
    for lato, nome in ((180, "icona-180.png"), (32, "icona-32.png")):
        p = scrivi("_icona.svg", ICONA(FONDO if lato == 180 else None))
        dst, w, h = K.png(p, lato)
        shutil.move(dst, os.path.join(ASSETS, nome)); os.remove(p)
        print(nome, w, h)
    p = scrivi("condivisione.svg", condivisione())
    dst, w, h = K.png(p, 1200)
    print("condivisione.png", w, h)

if __name__ == "__main__":
    main()
