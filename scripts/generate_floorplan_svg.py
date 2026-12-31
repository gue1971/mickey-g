#!/usr/bin/env python3
"""Generate clean, publication-grade architectural SVGs (Mickey-01-floor.svg & Mickey-02-entry.svg)
directly from layout.json and src/types/layout.ts — zero stale or orphaned coordinates!
Compass convention: Top = West (y=0), Bottom = East (y=5200), Left = South/Back (x=0), Right = North/Entry (x=18500).
"""
import json
import re
from pathlib import Path

ROOT = Path('/Users/gue1971/Antigravity/mickey-gemini')
data = json.load(open(ROOT / 'layout.json', encoding='utf-8'))
ts_txt = open(ROOT / 'src/types/layout.ts', encoding='utf-8').read()
stools = re.findall(r"id:\s*'([^']+)',\s*x_mm:\s*([0-9.]+),\s*y_mm:\s*([0-9.]+)", ts_txt)

SCALE = 0.1  # 10mm = 1 SVG unit (18500mm -> 1850px, 5200mm -> 520px)


def mm(v: float) -> str:
    return f"{v * SCALE:.2f}".rstrip('0').rstrip('.')


def build_svg(entry_zoom: bool = False) -> str:
    W, H = 2100, 1485
    ox, oy = (180, 290) if not entry_zoom else (-1060, 110)
    zoom = 0.93 if not entry_zoom else 1.72

    poly = data['room_polygon_mm']
    arch = data['architecture_mm']
    booth = arch['booth']
    pillar = arch['pillar']
    landing = arch['landing']
    sd = arch['sliding_door']
    stairs = arch['stairs']

    poly_d = ' '.join(
        f"{'M' if i == 0 else 'L'}{mm(x)} {mm(y)}" for i, (x, y) in enumerate(poly)
    ) + ' Z'

    title = 'ゲームプラザ・ミッキー　店内平面図（実測5.2m幅・改訂版）' if not entry_zoom else 'ゲームプラザ・ミッキー　入口・階段・トイレ詳細図'
    sheet_no = '01 / 02' if not entry_zoom else '02 / 02'

    parts: list[str] = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 {W} {H}" '
        f'font-family="Hiragino Kaku Gothic ProN, Hiragino Sans, Yu Gothic, sans-serif" stroke-linejoin="round" stroke-linecap="round">',
        f'<title>{title}</title>',
        '<defs>',
        '<pattern id="grid500" width="50" height="50" patternUnits="userSpaceOnUse">'
        '<path d="M50 0H0V50" fill="none" stroke="#dde4e2" stroke-width="0.9"/></pattern>',
        '<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse">'
        '<path d="M-1 1L1 -1M0 7L7 0M6 8L8 6" stroke="#9caeab" stroke-width="1.2"/></pattern>',
        '</defs>',
        f'<rect width="{W}" height="{H}" fill="#fbfaf6"/>',
        # Header
        '<rect x="74" y="53" width="12" height="71" fill="#c93628"/>',
        '<text x="108" y="78" fill="#00685f" font-size="18" font-weight="700">広島・的場町 ／ ゲームプラザ・ミッキー 1987 B1F 復元平面図（写真実測ベース）</text>',
        f'<text x="106" y="128" fill="#182f42" font-size="38" font-weight="750">{title}</text>',
        f'<text x="2026" y="78" fill="#00685f" font-size="18" font-weight="700" text-anchor="end">MICKEY / HIROSHIMA B1F   {sheet_no}</text>',
        '<text x="2026" y="122" fill="#182f42" font-size="20" font-weight="600" text-anchor="end">筐体 28 台 ／ 椅子 34 脚 ／ 延床 約 73.8 ㎡（幅 5,200 × 全長 18,500 mm）</text>',
        '<path d="M74 154H2026M74 1396H2026" stroke="#182f42" stroke-width="2" fill="none"/>',
        '<text x="74" y="1434" fill="#49616b" font-size="15">方位：上＝西（#01〜#10壁） ／ 右＝北（入口・階段側） ／ 下＝東（#16〜#26壁） ／ 左＝南（奥壁・エアコン）</text>',
        '<text x="2026" y="1434" fill="#49616b" font-size="15" text-anchor="end">単位 mm ／ layout.json 完全自動同期生成</text>',
        # Compass badge top-right of drawing area
        '<g transform="translate(1945 215)">',
        '<circle cx="0" cy="0" r="34" fill="#ffffff" stroke="#182f42" stroke-width="1.6"/>',
        '<path d="M0 0L24 0" stroke="#c93628" stroke-width="3"/>',
        '<polygon points="28,0 18,-6 18,6" fill="#c93628"/>',
        '<text x="0" y="-17" font-size="12" font-weight="700" fill="#182f42" text-anchor="middle">西</text>',
        '<text x="0" y="26" font-size="12" font-weight="700" fill="#182f42" text-anchor="middle">東</text>',
        '<text x="-21" y="4" font-size="12" font-weight="700" fill="#182f42" text-anchor="middle">南</text>',
        '<text x="20" y="-9" font-size="12" font-weight="700" fill="#c93628" text-anchor="middle">北</text>',
        '</g>',
        # Clipped drawing viewport
        '<clipPath id="vp"><rect x="64" y="164" width="1972" height="1220"/></clipPath>',
        f'<g clip-path="url(#vp)"><g transform="translate({ox} {oy}) scale({zoom})">',
        # Floor fill + 500mm grid
        f'<path d="{poly_d}" fill="#f6f3ea" stroke="none"/>',
        f'<path d="{poly_d}" fill="url(#grid500)" stroke="#182f42" stroke-width="4"/>',
        # Booth (小部屋)
        f'<rect x="{mm(booth["x"])}" y="{mm(booth["y"])}" width="{mm(booth["w"])}" height="{mm(booth["d"])}" fill="#eae6dc" stroke="#182f42" stroke-width="3"/>',
        f'<line x1="{mm(booth["x"])}" y1="{mm(booth["y"]+200)}" x2="{mm(booth["x"])}" y2="{mm(booth["y"]+booth["d"]-200)}" stroke="#4fa3c7" stroke-width="6"/>',
        f'<path d="M{mm(booth["x"]+250)} {mm(booth["d"])}L{mm(booth["x"]+250)} {mm(booth["d"]+750)}A75 75 0 0 0 {mm(booth["x"]+1000)} {mm(booth["d"])}" fill="none" stroke="#49616b" stroke-width="1.3" stroke-dasharray="4 3"/>',
        f'<text x="{mm(booth["x"]+booth["w"]/2)}" y="{mm(booth["d"]/2-100)}" font-size="17" font-weight="700" fill="#182f42" text-anchor="middle">小部屋</text>',
        f'<text x="{mm(booth["x"]+booth["w"]/2)}" y="{mm(booth["d"]/2+140)}" font-size="13" fill="#49616b" text-anchor="middle">{booth["w"]}×{booth["d"]}</text>',
        # Central Pillar (柱)
        f'<rect x="{mm(pillar["x"])}" y="{mm(pillar["y"])}" width="{mm(pillar["w"])}" height="{mm(pillar["d"])}" fill="url(#hatch)" stroke="#c93628" stroke-width="2.6"/>',
        f'<text x="{mm(pillar["x"]+pillar["w"]/2)}" y="{mm(pillar["y"]+pillar["d"]/2+55)}" font-size="14" font-weight="700" fill="#c93628" text-anchor="middle">柱</text>',
        # Back-wall AC & Framed Portrait
        f'<rect x="0" y="{mm(arch["back_wall_ac"]["y_center"]-775)}" width="14" height="{mm(1550)}" fill="#d8e3e8" stroke="#49616b" stroke-width="1.3" stroke-dasharray="4 2"/>',
        f'<rect x="0" y="{mm(arch["back_wall_poster"]["y_center"]-320)}" width="6" height="{mm(640)}" fill="#182f42"/>',
        f'<text x="-12" y="{mm(arch["back_wall_ac"]["y_center"]-840)}" font-size="11.5" fill="#49616b" text-anchor="end">エアコン・</text>',
        f'<text x="-12" y="{mm(arch["back_wall_ac"]["y_center"]-680)}" font-size="11.5" fill="#49616b" text-anchor="end">額装ポスター</text>',
        # Landing (踊り場) & Sliding door (引き戸)
        f'<rect x="{mm(landing["x"])}" y="{mm(landing["y"])}" width="{mm(landing["w"])}" height="{mm(landing["d"])}" fill="#e2e5e6" stroke="#182f42" stroke-width="2.4"/>',
        f'<line x1="{mm(sd["x1"])}" y1="{mm(sd["y1"])}" x2="{mm(sd["x2"])}" y2="{mm(sd["y2"])}" stroke="#8b5a2b" stroke-width="6"/>',
        f'<text x="{mm(landing["x"]+landing["w"]/2)}" y="{mm(landing["y"]+landing["d"]/2+50)}" font-size="14" font-weight="700" fill="#182f42" text-anchor="middle">踊り場</text>',
        f'<text x="{mm((sd["x1"]+sd["x2"])/2)}" y="{mm(sd["y1"]-110)}" font-size="12" font-weight="700" fill="#8b5a2b" text-anchor="middle">木製引き戸 1,000</text>',
        # Stairs (階段) + Under-stairs Toilet (トイレ)
        f'<rect x="{mm(stairs["x"])}" y="{mm(stairs["y"])}" width="{mm(stairs["w"])}" height="{mm(stairs["d"])}" fill="#dfe4e6" stroke="#182f42" stroke-width="2.4"/>',
    ]

    # 12 stair treads
    for t in range(1, 12):
        tx = stairs['x'] + stairs['w'] * t / 12
        parts.append(f'<line x1="{mm(tx)}" y1="{mm(stairs["y"])}" x2="{mm(tx)}" y2="{mm(stairs["y"]+stairs["d"])}" stroke="#6c7d85" stroke-width="1.2"/>')
    parts.append(
        f'<text x="{mm(stairs["x"]+stairs["w"]*0.35)}" y="{mm(stairs["y"]+stairs["d"]/2+50)}" font-size="13" font-weight="700" fill="#182f42" text-anchor="middle">階段（幅900）→1F</text>'
    )
    # Under-stairs toilet dashed outline
    parts.append(
        f'<rect x="{mm(16950)}" y="{mm(4300)}" width="{mm(1550)}" height="{mm(860)}" fill="#d9ece5" fill-opacity="0.65" stroke="#0c6b58" stroke-width="1.8" stroke-dasharray="5 3"/>'
    )
    parts.append(
        f'<text x="{mm(17725)}" y="{mm(4780)}" font-size="12" font-weight="700" fill="#0c6b58" text-anchor="middle">階段下トイレ</text>'
    )

    # Stools (drawn beneath/around tables)
    parts.append('<g id="stools">')
    for sid, sx_s, sy_s in stools:
        sx, sy = float(sx_s), float(sy_s)
        if sid == 'S-round-10':
            parts.append(f'<circle cx="{mm(sx)}" cy="{mm(sy)}" r="16" fill="#2b2d30" stroke="#111" stroke-width="1.5"/>')
        else:
            parts.append(
                f'<rect x="{mm(sx-165)}" y="{mm(sy-165)}" width="{mm(330)}" height="{mm(330)}" rx="4" fill="#d9423a" fill-opacity="0.88" stroke="#7a1c17" stroke-width="1.2"/>'
            )
    parts.append('</g>')

    # Units (all 28 cabinets + EX/TR/UC)
    parts.append('<g id="machines">')
    for u in data['units']:
        num = u['num']
        cx, cy = u['x_mm'], u['y_mm']
        uw, ud = u['w_mm'], u['d_mm']
        ang = u['angle_deg']
        if num == 15:
            fill = '#e05344'
        elif num in (27, 28):
            fill = '#b8d8cc'
        elif isinstance(num, str):
            fill = '#d9d4c7'
        elif num in (16, 17, 18):
            fill = '#e4d8c0'
        else:
            fill = '#c9dce3'

        lbl = f"{num:02d}" if isinstance(num, int) else num
        parts.append(
            f'<g id="{u["id"]}" transform="translate({mm(cx)} {mm(cy)})" '
            f'data-x-mm="{cx}" data-y-mm="{cy}" data-w-mm="{uw}" data-d-mm="{ud}" data-angle="{ang}">'
            f'<title>{lbl} {u["title"]} ({uw}×{ud}×{u["h_mm"]}mm)</title>'
            f'<g transform="rotate({ang})">'
            f'<rect x="{mm(-uw/2)}" y="{mm(-ud/2)}" width="{mm(uw)}" height="{mm(ud)}" rx="3" fill="{fill}" stroke="#182f42" stroke-width="1.8"/>'
            f'<line x1="{mm(-uw*0.32)}" y1="{mm(ud/2-40)}" x2="{mm(uw*0.32)}" y2="{mm(ud/2-40)}" stroke="#182f42" stroke-width="2.2"/>'
            '</g>'
            f'<circle cx="0" cy="0" r="12" fill="#182f42"/>'
            f'<text x="0" y="4.5" font-size="11.5" font-weight="750" fill="#ffffff" text-anchor="middle">{lbl}</text>'
            '</g>'
        )
    parts.append('</g>')

    # Clean outer dimension lines
    parts.extend([
        '<g stroke="#49616b" stroke-width="1.3" fill="#182f42" font-size="14" font-weight="600">',
        # Top width 11,500
        '<path d="M0 -34H1150M0 -42V-26M1150 -42V-26" fill="none"/>',
        '<text x="575" y="-42" text-anchor="middle" stroke="none">11,500</text>',
        # Corridor width 7,000
        '<path d="M1150 286H1850M1150 278V294M1850 278V294" fill="none"/>',
        '<text x="1500" y="278" text-anchor="middle" stroke="none">7,000</text>',
        # Total length 18,500
        '<path d="M0 562H1850M0 554V570M1850 554V570" fill="none"/>',
        '<text x="925" y="582" text-anchor="middle" stroke="none">全長 18,500 mm</text>',
        # Left height 5,200
        '<path d="M-36 0V520M-44 0H-28M-44 520H-28" fill="none"/>',
        '<text x="-48" y="264" text-anchor="end" stroke="none">5,200</text>',
        # Right corridor height 2,000
        '<path d="M1886 320V520M1878 320H1894M1878 520H1894" fill="none"/>',
        '<text x="1902" y="424" text-anchor="start" stroke="none">2,000</text>',
        '</g>',
        '</g></g>',
    ])

    # Clean compact legend table below the floorplan on sheet 01
    if not entry_zoom:
        parts.append('<g transform="translate(86 930)">')
        parts.append('<text x="0" y="0" font-size="16" font-weight="700" fill="#182f42">配置一覧（全28台＋什器3点）</text>')
        cols = 4
        per_col = 8
        for idx, u in enumerate(data['units']):
            c = idx // per_col
            r = idx % per_col
            lx = c * 485
            ly = 28 + r * 30
            lbl = f"#{u['num']:02d}" if isinstance(u['num'], int) else f"#{u['num']}"
            parts.append(f'<text x="{lx}" y="{ly}" font-size="13" font-weight="700" fill="#c93628">{lbl}</text>')
            parts.append(f'<text x="{lx+42}" y="{ly}" font-size="13" fill="#182f42">{u["title"]}</text>')
            parts.append(f'<text x="{lx+310}" y="{ly}" font-size="11.5" fill="#5d727c">({int(u["x_mm"])}, {int(u["y_mm"])})</text>')
        parts.append('</g>')

    parts.append('</svg>')
    return '\n'.join(parts)


(ROOT / 'reference/Mickey-01-floor.svg').write_text(build_svg(False), encoding='utf-8')
(ROOT / 'reference/Mickey-02-entry.svg').write_text(build_svg(True), encoding='utf-8')
print('Cleanly regenerated Mickey-01-floor.svg & Mickey-02-entry.svg!')
