#!/usr/bin/env python3
"""
Converte i PDF di stampa di atlantico (01_STAMPA) in SVG per il configuratore.

    python3 strumenti/pdf_in_svg.py

Legge   ../01_STAMPA/guida.pdf e quaterno_{bianca,gialla,lucido}.pdf  (non li modifica)
Scrive  assets/pagine/{guida,bianca,gialla,lucido}-NN.svg  ritagliati al rifilo, 100 x 140 mm

Solo libreria standard: i PDF sono quelli di genera.py (ReportLab), con tracciati
vettoriali, colori CMYK e testo già convertito in curve. Il convertitore capisce
quel sottoinsieme di operatori e si ferma se ne incontra altri, così non sbaglia
in silenzio. Si rilancia ogni volta che cambiano i file di stampa.
"""
import base64, os, re, sys, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
SITO = os.path.dirname(HERE)
STAMPA = os.path.join(os.path.dirname(SITO), "01_STAMPA")
OUT = os.path.join(SITO, "assets", "pagine")
MM = 72 / 25.4
FILES = {"guida": "guida.pdf", "bianca": "quaterno_bianca.pdf",
         "gialla": "quaterno_gialla.pdf", "lucido": "quaterno_lucido.pdf"}


# ---------------- lettura del PDF ----------------
def objects(data):
    return {int(m.group(1)): m.group(2) for m in
            re.finditer(rb"(\d+) 0 obj\s*(.*?)\s*endobj", data, re.S)}

def pages(objs):
    """pagine nell'ordine del nodo /Pages"""
    root = next(v for v in objs.values() if b"/Type /Pages" in v)
    kids = re.search(rb"/Kids \[(.*?)\]", root, re.S).group(1)
    return [int(n) for n in re.findall(rb"(\d+) 0 R", kids)]

def box(obj, name):
    return [float(v) for v in re.search(rb"/" + name + rb" \[ ([^\]]+) \]", obj).group(1).split()]

def stream(obj):
    head, body = obj.split(b"stream", 1)
    body = body.rsplit(b"endstream", 1)[0].strip(b"\r\n")
    if b"/ASCII85Decode" in head:
        b = re.sub(rb"\s", b"", body)
        b = b[2:] if b.startswith(b"<~") else b
        b = b[:-2] if b.endswith(b"~>") else b
        body = base64.a85decode(b)
    if b"/FlateDecode" in head:
        body = zlib.decompress(body)
    return body.decode("latin-1")


# ---------------- interprete degli operatori ----------------
TOKEN = re.compile(r"-?\d*\.?\d+|/[^\s/\[\]()<>]+|\[|\]|[A-Za-z'\"*]+")

def gray(c, m, y, k):
    """CMYK → grigio sRGB. Le pagine di atlantico usano solo il nero (K)."""
    if c == m == y == k == 1:                         # nero di registro: solo segni di taglio, fuori dal rifilo
        return "#000000"
    if c or m or y:
        raise ValueError("colore non solo nero: %s" % [c, m, y, k])
    v = round(255 * (1 - k))
    return "#%02x%02x%02x" % (v, v, v)

def f(v):
    s = "%.3f" % v
    return s.rstrip("0").rstrip(".") if "." in s else s

def page_svg(content, trim, crop=True):
    x0, y0, x1, y1 = trim
    ctm = [1, 0, 0, 1, 0, 0]
    stack = []
    st = dict(fill="#000000", stroke="#000000", lw=1.0, cap=0)
    path, pts, out, ops = [], [], [], []
    clip_pending = False
    W_, H_ = (x1 - x0) / MM, (y1 - y0) / MM

    def T(x, y):
        a, b, c, d, e, g = ctm
        X, Y = a * x + c * y + e, b * x + d * y + g
        return (X - x0) / MM, (y1 - Y) / MM          # mm, origine in alto a sinistra

    def scale():
        a, b, c, d = ctm[:4]
        return (abs(a * d - b * c)) ** .5

    def emit(fill, stroke):
        if not path:
            return
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        if max(xs) < 0 or min(xs) > W_ or max(ys) < 0 or min(ys) > H_:
            return                                      # tutto fuori dal rifilo: segni di taglio
        d = "".join(path)
        attrs = []
        # cerchio di ReportLab (m + 4 curve + h): diventa <circle>, molto più leggero
        if len(path) in (5, 6) and path[0][0] == "M" and all(x[0] == "C" for x in path[1:5]):
            w, h = max(xs) - min(xs), max(ys) - min(ys)
            if abs(w - h) < 1e-3:
                cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
                geom = 'cx="%s" cy="%s" r="%s"' % (f(cx), f(cy), f(w / 2))
                out.append(("circle", geom, fill, stroke, dict(st), scale()))
                return
        out.append(("path", 'd="%s"' % d, fill, stroke, dict(st), scale()))

    def render(tag, geom, fill, stroke, s_, sc):
        attrs = []
        attrs.append('fill="%s"' % s_["fill"] if fill else 'fill="none"')
        if stroke:
            attrs.append('stroke="%s" stroke-width="%s"' % (s_["stroke"], f(s_["lw"] * sc / MM)))
            if s_["cap"] == 1:
                attrs.append('stroke-linecap="round"')
            elif s_["cap"] == 2:
                attrs.append('stroke-linecap="square"')
        return '<%s %s %s/>' % (tag, geom, " ".join(attrs))

    for tok in TOKEN.findall(content):
        if tok[0] in "-.0123456789":
            ops.append(float(tok)); continue
        if tok[0] in "/[]":
            ops.append(tok); continue
        o, a = tok, ops; ops = []
        if o == "q":
            stack.append((list(ctm), dict(st)))
        elif o == "Q":
            ctm, st = stack.pop()
        elif o == "cm":
            p, q_, r, s, t, u = a
            A, B, C, D, E, G = ctm
            ctm = [p * A + q_ * C, p * B + q_ * D, r * A + s * C, r * B + s * D,
                   t * A + u * C + E, t * B + u * D + G]
        elif o == "k":
            st["fill"] = gray(*a)
        elif o == "K":
            st["stroke"] = gray(*a)
        elif o == "g":
            st["fill"] = gray(0, 0, 0, 1 - a[0])
        elif o == "G":
            st["stroke"] = gray(0, 0, 0, 1 - a[0])
        elif o == "w":
            st["lw"] = a[0]
        elif o == "J":
            st["cap"] = int(a[0])
        elif o in ("j", "M", "d", "i", "ri", "gs"):
            pass                                        # non cambiano il disegno a questa scala
        elif o == "m":
            p_ = T(*a); pts.append(p_); path.append("M%s %s" % tuple(map(f, p_)))
        elif o == "l":
            p_ = T(*a); pts.append(p_); path.append("L%s %s" % tuple(map(f, p_)))
        elif o == "c":
            cp = [T(a[i], a[i + 1]) for i in (0, 2, 4)]; pts.extend(cp)
            path.append("C" + " ".join("%s %s" % (f(x), f(y)) for x, y in cp))
        elif o == "h":
            path.append("Z")
        elif o == "re":
            x, y, w, h = a
            rp = [T(x, y), T(x + w, y), T(x + w, y + h), T(x, y + h)]; pts.extend(rp)
            path.append("M%s %sL%s %sL%s %sL%s %sZ" % tuple(f(v) for p in rp for v in p))
        elif o in ("f", "F", "f*"):
            emit(True, False); path, pts = [], []
        elif o in ("S",):
            emit(False, True); path, pts = [], []
        elif o in ("s",):
            path.append("Z"); emit(False, True); path, pts = [], []
        elif o in ("B", "B*"):
            emit(True, True); path, pts = [], []
        elif o == "n":
            path, pts = [], []
        elif o in ("W", "W*"):
            clip_pending = True                         # i tracciati di ritaglio di ReportLab coincidono con la pagina
        elif o in ("BT", "ET", "Tf", "Td", "Tj", "TJ", "Tm", "TL", "Tc", "Tw", "Tz", "Ts", "Tr", "T*"):
            if o in ("Tj", "TJ"):
                raise ValueError("testo non convertito in curve")
        elif o == "Do":
            raise ValueError("immagini o oggetti esterni non previsti")
        else:
            raise ValueError("operatore PDF non gestito: %s" % o)

    if not out:
        return None                                     # pagina non stampata (lucido)
    # elementi consecutivi con lo stesso stile vanno in un gruppo che porta lo stile una volta sola
    body, last = [], None
    for tag, geom, fill, stroke, s_, sc in out:
        el = render(tag, geom, fill, stroke, s_, sc)
        style = el[len(tag) + len(geom) + 2:-2]
        if style != last:
            if last is not None:
                body.append("</g>")
            body.append("<g %s>" % style); last = style
        body.append("<%s %s/>" % (tag, geom))
    body.append("</g>")
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s">%s</svg>\n'
            % (f(W_), f(H_), "".join(body)))


def main():
    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT):
        if old.endswith(".svg"):
            os.remove(os.path.join(OUT, old))
    manifest, uniche = {}, {}
    for nome, fn in FILES.items():
        data = open(os.path.join(STAMPA, fn), "rb").read()
        objs = objects(data)
        for i, pn in enumerate(pages(objs), 1):
            pobj = objs[pn]
            trim = box(pobj, b"TrimBox")
            cref = int(re.search(rb"/Contents (\d+) 0 R", pobj).group(1))
            svg = page_svg(stream(objs[cref]), trim)
            if svg is None:                             # pagina non stampata
                manifest.setdefault(nome, []).append(None); continue
            # pagine identiche (es. tutte le dispari della gialla) condividono un file solo
            if svg not in uniche:
                uniche[svg] = "%s-%02d.svg" % (nome, i)
                open(os.path.join(OUT, uniche[svg]), "w").write(svg)
            manifest.setdefault(nome, []).append(uniche[svg])
        print("%-7s %2d pagine" % (nome, i))
    import json
    with open(os.path.join(OUT, "pagine.js"), "w") as fh:
        fh.write("// generato da strumenti/pdf_in_svg.py: non modificare a mano\n"
                 "window.ATLANTICO_PAGINE = %s;\n" % json.dumps(manifest, indent=1))
    print("%d file unici" % len(uniche))

if __name__ == "__main__":
    try:
        main()
    except ValueError as e:
        sys.exit("fermo: %s" % e)
