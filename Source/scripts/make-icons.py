#!/usr/bin/env python3
"""Generate KomakYar launcher icons (legacy PNG + adaptive foreground) and a 512px store icon.
Original artwork: shield + house + door. No Red Cross/Crescent emblem is used."""
import os, sys
from PIL import Image, ImageDraw

NAVY = (11, 27, 58, 255)
WHITE = (255, 255, 255, 255)
AMBER = (255, 159, 28, 255)
SS = 4  # supersampling

def bez(p0, p1, p2, n=24):
    return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0], (1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in [i/n for i in range(n+1)]]

def shield_pts():
    left = [(0.5, 0.02), (0.08, 0.15), (0.08, 0.50)] + bez((0.08, 0.50), (0.12, 0.82), (0.5, 0.98))[1:]
    right = [(1 - x, y) for x, y in reversed(left[1:])]
    return left + right

def draw_mark(img, box):
    """box=(x0,y0,w,h): square area in which the shield is drawn"""
    x0, y0, w, h = box
    d = ImageDraw.Draw(img)
    P = lambda pts: [(x0 + x*w, y0 + y*h) for x, y in pts]
    d.polygon(P(shield_pts()), fill=WHITE)
    # house
    d.polygon(P([(0.5, 0.25), (0.22, 0.50), (0.78, 0.50)]), fill=NAVY)
    d.rectangle(P([(0.30, 0.48), (0.70, 0.76)]) , fill=NAVY)
    d.rectangle(P([(0.44, 0.60), (0.56, 0.76)]), fill=AMBER)

def foreground(px):
    S = px * SS
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    safe = S * 66 / 108                    # adaptive-icon safe zone
    draw_mark(img, ((S - safe) / 2, (S - safe) / 2, safe, safe))
    return img.resize((px, px), Image.LANCZOS)

def legacy(px):
    S = px * SS
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 0.22), fill=NAVY)
    m = S * 0.72
    draw_mark(img, ((S - m) / 2, (S - m) / 2 + S * 0.01, m, m))
    return img.resize((px, px), Image.LANCZOS)

if __name__ == '__main__':
    res = sys.argv[1]                      # .../res
    dens = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
    for name, f in dens.items():
        d = os.path.join(res, f'mipmap-{name}')
        os.makedirs(d, exist_ok=True)
        legacy(int(48 * f)).save(os.path.join(d, 'ic_launcher.png'), optimize=True)
        foreground(int(108 * f)).save(os.path.join(d, 'ic_launcher_foreground.png'), optimize=True)
    if len(sys.argv) > 2:
        legacy(512).save(sys.argv[2], optimize=True)
    print('icons ok')
