"""Gera public/escritorio.png e public/escritorio-arte.js a partir da arte do pixel-agents (MIT).
Uso: python scripts/arte-escritorio.py <pasta do clone de github.com/pixel-agents-hq/pixel-agents>"""
import json, os, sys
from PIL import Image

PA = sys.argv[1]; AQUI = os.path.join(os.path.dirname(__file__), '..', 'public')
abre = lambda p: Image.open(os.path.join(PA, p)).convert('RGBA')
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def tinge(im, cor):
    """Troca a cor e guarda o sombreado do desenho."""
    px = list(im.getdata()); lum = lambda p: (p[0] * 3 + p[1] * 6 + p[2]) / 2550
    tons = sorted(lum(p) for p in px if p[3]) or [1]; alto = tons[int(len(tons) * 0.9)] or 1; c = rgb(cor); out = Image.new('RGBA', im.size)
    out.putdata([(*(min(255, int(v * (0.18 + 0.82 * lum(p) / alto))) for v in c), p[3]) for p in px]); return out

def rampa(im, *cores):
    """Mapa de tons: do mais escuro ao mais claro do desenho para a escala dada."""
    cs = [rgb(c) for c in cores]; out = Image.new('RGBA', im.size); d = []
    for r, g, b, a in im.getdata():
        t = (r * 3 + g * 6 + b) / 2550 * (len(cs) - 1); i = min(int(t), len(cs) - 2); f = t - i
        d.append((*(int(cs[i][k] * (1 - f) + cs[i + 1][k] * f) for k in range(3)), a))
    out.putdata(d); return out

# ---------- pessoas: 12 adultos, roupa de trabalho, cores sóbrias ----------
A = 'core/src/characters/art/'
PELE = [None, '#e0a883', '#b77f5c', '#8a5a3f']
GENTE = [  # pele, cabelo, cor do cabelo, [(peça, cor)...]
    (0, 'short', '#3a2b22', [('top/tshirt', '#d2d4d9'), ('full/suit_and_tie', '#3a4f75')]),
    (1, 'shoulder_length', '#2b2320', [('pants/jeans', '#34373f'), ('top/turtleneck', '#4a4f5c'), ('jacket/blazer', '#7b8294')]),
    (2, 'slicked_back', '#1f1c1c', [('pants/jeans', '#2f323a'), ('top/long_sleeved_shirt', '#cfd2d8')]),
    (0, 'low_ponytail', '#6b4a30', [('pants/jeans', '#3a3e48'), ('top/long_sleeved_shirt', '#c9ccd2'), ('jacket/vest', '#4c566b')]),
    (3, 'short', '#1d1a1a', [('pants/jeans', '#30333b'), ('top/turtleneck', '#6d7484')]),
    (1, 'parted', '#8b8d92', [('top/tshirt', '#d2d4d9'), ('full/suit_and_tie', '#555b68')]),
    (0, 'long', '#4a3426', [('pants/jeans', '#363a43'), ('top/tshirt', '#c4c7ce'), ('jacket/long_coat', '#59606f')]),
    (2, 'bob', '#241f1f', [('pants/jeans', '#2f3440'), ('top/turtleneck', '#3f5374')]),
    (0, 'side_swept', '#8a6a45', [('pants/jeans', '#3b4152'), ('top/tshirt', '#d2d4d9'), ('jacket/open_shirt', '#5d6b85')]),
    (3, 'low_ponytail', '#1f1b1b', [('pants/jeans', '#33363e'), ('top/long_sleeved_shirt', '#8d94a3')]),
    (1, 'short', '#2a2321', [('pants/jeans', '#3a3d45'), ('top/tshirt', '#9aa0ad'), ('jacket/blazer', '#454b59')]),
    (1, 'shoulder_length', '#94969b', [('pants/jeans', '#31343c'), ('top/turtleneck', '#b9bdc6')]),
]
BARBA = {2: '#1f1c1c', 5: '#8b8d92', 10: '#2a2321'}
def pessoa(i):
    pele, cab, cor, roupas = GENTE[i]; s = abre(A + 'body/flat.png'); s = tinge(s, PELE[pele]) if PELE[pele] else s
    for n in ('whites', 'iris.both', 'lashes'):
        e = abre(A + f'eyes/plain/{n}.png'); s.alpha_composite(tinge(e, '#4a3a30') if n == 'iris.both' else e)
    s.alpha_composite(tinge(abre(A + 'shoes/sneakers.png'), '#2a2b30'))
    for p, c in roupas: s.alpha_composite(tinge(abre(A + p + '.png'), c))
    if i in BARBA: s.alpha_composite(tinge(abre(A + 'beard/full_beard.png'), BARBA[i]))
    s.alpha_composite(tinge(abre(A + f'hair/{cab}.png'), cor)); return s

# ---------- móveis: grafite, nogueira escura e folha apagada ----------
M = 'webview-ui/public/assets/furniture/'
MAD = ('#141213', '#3a302b', '#5d4c40', '#7a6554', '#94806c'); GRA = ('#131417', '#2b2e35', '#4b505c', '#737a89', '#a3a9b6')
FOL = ('#101513', '#22332b', '#35503f', '#527059', '#7a9680'); LIV = ('#15151a', '#33363f', '#4d5a72', '#77808f', '#aab0bb')
MOVEIS = {
    'mesa': ('DESK/DESK_FRONT', MAD), 'balcao': ('SMALL_TABLE/SMALL_TABLE_FRONT', MAD), 'centro': ('COFFEE_TABLE/COFFEE_TABLE', MAD),
    'sofa': ('SOFA/SOFA_FRONT', GRA), 'cadeira': ('CUSHIONED_CHAIR/CUSHIONED_CHAIR_FRONT', GRA), 'cadeiraLado': ('CUSHIONED_CHAIR/CUSHIONED_CHAIR_SIDE', GRA), 'banco': ('CUSHIONED_BENCH/CUSHIONED_BENCH', GRA),
    'pcOn1': ('PC/PC_FRONT_ON_1', 'pc'), 'pcOn2': ('PC/PC_FRONT_ON_2', 'pc'), 'pcOff': ('PC/PC_FRONT_OFF', 'pc'), 'pcCostas': ('PC/PC_BACK', 'pc'),
    'livros': ('DOUBLE_BOOKSHELF/DOUBLE_BOOKSHELF', LIV), 'estante': ('BOOKSHELF/BOOKSHELF', LIV), 'quadro': ('WHITEBOARD/WHITEBOARD', GRA), 'relogio': ('CLOCK/CLOCK', GRA),
    'planta': ('PLANT/PLANT', FOL), 'planta2': ('PLANT_2/PLANT_2', FOL), 'plantaG': ('LARGE_PLANT/LARGE_PLANT', FOL), 'lixo': ('BIN/BIN', GRA), 'cafe': ('COFFEE/COFFEE', GRA),
}
def movel(arq, tom):
    im = abre(M + arq + '.png')
    if tom != 'pc': return rampa(im, *tom)
    base = rampa(im, '#0f1013', '#2a2d34', '#454a55', '#666d7b', '#8b92a1'); p, q = im.load(), base.load() # a tela acesa é a única cor: o azul do BatZap
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            if a and g > r + 30 and g > b + 10: q[x, y] = (*(rgb('#4d9bff') if g > 150 else rgb('#17345c')), a)
    return base

folha = Image.new('RGBA', (512, 288 + 160)); mapa = {}
for i in range(12): folha.paste(pessoa(i), (i % 4 * 128, i // 4 * 96))
x, y, alt = 0, 288, 0
for n, (arq, tom) in sorted(MOVEIS.items(), key=lambda kv: -abre(M + kv[1][0] + '.png').height):
    im = movel(arq, tom); cx = im.getbbox(); im = im.crop(cx)
    if x + im.width > 512: x, y, alt = 0, y + alt, 0
    folha.paste(im, (x, y)); mapa[n] = [x, y, im.width, im.height]; x += im.width; alt = max(alt, im.height)
folha = folha.crop((0, 0, 512, y + alt)); folha.save(os.path.join(AQUI, 'escritorio.png'), optimize=True)
with open(os.path.join(AQUI, 'escritorio-arte.js'), 'w', encoding='utf8', newline='\n') as f:
    f.write('// Gerado por scripts/arte-escritorio.py: recorte de cada móvel em escritorio.png, [x, y, largura, altura].\n// Pessoas: 12 folhas de 128x96, 4 por linha; em cada uma, linhas = frente, costas, direita; colunas = anda 1-3, digita 1-2, lê 1-2, sentado.\nexport const MOVEL = ' + json.dumps(mapa, separators=(',', ':')) + ';\n')
print(folha.size, os.path.getsize(os.path.join(AQUI, 'escritorio.png')))
