"""Dibuja los íconos: un disco rojo de 25 sobre amarillo. Uso: python instalable/iconos.py"""
from PIL import Image, ImageDraw
from pathlib import Path
S = 1024
def dibujar(escala):
    im = Image.new("RGB", (S, S), "#ffc91f"); d = ImageDraw.Draw(im); c = S / 2
    def r(x0, y0, x1, y1, color, rad=0):
        q = lambda v: c + (v - c) * escala
        d.rounded_rectangle([q(x0), q(y0), q(x1), q(y1)], rad * escala, fill=color)
    r(60, 484, 964, 540, "#7b8086", 10); r(60, 484, 964, 500, "#dfe1e4", 8)
    for lado in (1, -1):
        def p(a, b, y0, y1, color, rad):
            x0, x1 = (a, b) if lado == 1 else (S - b, S - a)
            r(x0, y0, x1, y1, color, rad)
        for a, b, y0, y1, claro, oscuro in ((262, 366, 192, 832, "#d3202f", "#a31522"), (164, 248, 272, 752, "#1f5fbf", "#164791")):
            p(a, b, y0, y1, oscuro, 22); p(a, b, y0, y1 - 90, claro, 22)
        p(376, 412, 430, 594, "#3a3d40", 10)
    return im
sal = Path(__file__).parent
normal, mascara = dibujar(1), dibujar(0.78)
for n in (192, 512): normal.resize((n, n), Image.LANCZOS).save(sal / f"icono-{n}.png")
mascara.resize((512, 512), Image.LANCZOS).save(sal / "icono-mascara.png")
normal.resize((180, 180), Image.LANCZOS).save(sal / "icono-apple.png")
