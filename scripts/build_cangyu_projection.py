#!/usr/bin/env python3
"""构建「藏域」语义地形的示意投影与密度等高线底图。

- 读取 data/official-collection.json（既有字段，不新增事实）。
- 对 6 个类别维度（收藏机构 / 主材料 / 主工艺 / 纹样母题 / 来源国 / 年代）的指示矩阵做
  多重对应分析（MCA, Multiple Correspondence Analysis），并分别以每个维度为「主维度」
  将其指示列加权 3 倍后重投影（共 6 套前两维坐标）；纵轴对长尾做 signed power 压缩。
- 输出：
  data/cangyu-projection.json         6 套投影的记录点、50 个类别重心锚点与惯量（1540 × 800 设计空间）
  assets/cangyu-terrain-<dim>.png     6 张透明背景核密度等高线底图（同设计空间）

运行：python -X utf8 scripts/build_cangyu_projection.py
依赖：numpy、matplotlib（仅生成时使用，页面运行时不依赖）
"""
import collections
import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data' / 'official-collection.json'
OUT_JSON = ROOT / 'data' / 'cangyu-projection.json'
OUT_MAP = ROOT / 'assets' / 'cangyu-terrain.png'
DESIGN_W, DESIGN_H = 1540, 800


def build_categories(items):
    top = ['中国', '埃及', '法国', '英国', '伊朗', '德国']
    single = collections.Counter()
    for x in items:
        cs = x.get('countries') or []
        if len(cs) == 1:
            single[cs[0]] += 1
    rest = [c for c in single if c not in top]
    rest_label = f'其他 {len(rest)} 国'

    def origin(x):
        cs = x.get('countries') or []
        if not cs:
            return '未标注'
        if len(cs) > 1:
            return '多国家'
        return cs[0] if cs[0] in top else rest_label

    def motif(x):
        ms = x.get('motifs') or []
        if not ms:
            return '无纹样'
        if len(ms) > 1:
            return '多重母题'
        return ms[0]

    def era(x):
        s, e = x.get('start'), x.get('end')
        if not isinstance(s, (int, float)) or not isinstance(e, (int, float)):
            return '无年代'
        m = (s + e) / 2
        if m < 1:
            return '前3500—前1'
        if m < 1000:
            return '1—999'
        if m < 1500:
            return '1000—1499'
        if m < 1800:
            return '1500—1799'
        if m < 2000:
            return '1800—1999'
        return '2000—2099'

    defs = [
        ('museum', lambda x: x['museum']),
        ('material', lambda x: x['material']),
        ('technique', lambda x: x['technique']),
        ('motif', motif),
        ('origin', origin),
        ('era', era),
    ]
    cats = []
    cat_key = {}
    for key, fn in defs:
        vals = []
        for x in items:
            v = fn(x)
            if v not in vals:
                vals.append(v)
        for v in vals:
            cat_key[(key, v)] = len(cats)
            cats.append((key, v))
    return defs, cats, cat_key


PRIMARY_DIMS = ['material', 'museum', 'technique', 'motif', 'origin', 'era']
PRIMARY_WEIGHT = 2.0  # 当前着色维度（主维度）的指示列权重，其余五维各 1.0


def build_projection(items, Z, defs, cats, cat_key, active_dim):
    """对指定主维度加权 3 倍后做 MCA，返回该主维度的展示坐标与诊断信息。"""
    n, J = Z.shape
    Q = len(defs)
    weights = np.ones(J, dtype=np.float64)
    for j, (key, _v) in enumerate(cats):
        if key == active_dim:
            weights[j] = PRIMARY_WEIGHT
    total_weight = float(weights.sum())  # 5 * 1 + 3 = 8

    # 加权 MCA：P 的行为记录、列为加权后的类别边际，r_i = 1/n 保持不变
    P = Z * weights[None, :] / (n * total_weight)
    r = np.full(n, 1.0 / n)
    c = P.sum(axis=0)
    E = np.outer(r, c)
    S = (P - E) / np.sqrt(E)
    U, s, Vt = np.linalg.svd(S, full_matrices=False)
    row = (U[:, :2] * s[:2]) / np.sqrt(r)[:, None]
    inertia = s * s
    total_inertia = inertia.sum()

    # 仅展示坐标：按本套投影的行坐标最小/最大值独立归一（横轴线性、纵轴做 signed power(0.60)
    # 压缩长尾），并留 2% 内边距，避免极端点贴边或裁掉圆圈。
    xmin, xmax = float(row[:, 0].min()), float(row[:, 0].max())
    ymin, ymax = float(row[:, 1].min()), float(row[:, 1].max())

    X0, X1, Y0, Y1 = 170.0, 1370.0, 100.0, 730.0

    def to_design(ux, uy):
        nx = ((ux - xmin) / (xmax - xmin)) * 2.0 - 1.0
        ny = ((uy - ymin) / (ymax - ymin)) * 2.0 - 1.0
        tx = nx * 0.98
        ty = np.sign(ny) * (abs(ny) ** 0.60) * 0.97
        dx = X0 + (tx + 1.0) / 2.0 * (X1 - X0)
        dy = Y0 + (1.0 - (ty + 1.0) / 2.0) * (Y1 - Y0)
        return round(float(dx), 1), round(float(dy), 1)

    points = [to_design(float(row[i, 0]), float(row[i, 1])) for i in range(n)]
    pts_arr = np.array(points, dtype=np.float64)

    # 类别重心锚点：全部携带该类别记录在展示设计坐标中的件数加权平均位置
    anchors = {}
    for j, (key, v) in enumerate(cats):
        carrying = Z[:, j] > 0
        ax, ay = pts_arr[carrying].mean(axis=0)
        anchors[f'{key}:{v}'] = [round(float(ax), 1), round(float(ay), 1)]

    return {
        'mapBox': [X0, Y0, X1, Y1],
        'varianceExplainedPct': [
            round(float(inertia[0] / total_inertia * 100), 2),
            round(float(inertia[1] / total_inertia * 100), 2),
        ],
        'explainedPct': [
            round(float(inertia[0] / total_inertia * 100), 2),
            round(float(inertia[1] / total_inertia * 100), 2),
        ],
        'totalInertia': round(float(total_inertia), 4),
        'terrain': f'assets/cangyu-terrain-{active_dim}.png',
        'points': [[p[0], p[1]] for p in points],
        'anchors': anchors,
    }


def write_terrain(points, out_path):
    """把一套投影的 4,312 个点画成透明背景的核密度等高线 PNG。"""
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt

    px = np.array([p[0] for p in points])
    py = np.array([p[1] for p in points])
    GX, GY = 220, 120
    hist, _, _ = np.histogram2d(py, px, bins=[GY, GX], range=[[40, DESIGN_H - 20], [30, DESIGN_W - 30]])

    def gauss_kernel(sigma):
        rad = int(sigma * 3)
        xs = np.arange(-rad, rad + 1)
        k = np.exp(-xs * xs / (2 * sigma * sigma))
        return k / k.sum()

    def blur(a, sigma):
        k = gauss_kernel(sigma)
        out = np.apply_along_axis(lambda m: np.convolve(m, k, mode='same'), 0, a)
        out = np.apply_along_axis(lambda m: np.convolve(m, k, mode='same'), 1, out)
        return out

    dens = blur(hist, 4.2)
    dens /= max(dens.max(), 1e-9)
    fig = plt.figure(figsize=(DESIGN_W / 100.0, DESIGN_H / 100.0), dpi=100)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, DESIGN_W)
    ax.set_ylim(DESIGN_H, 0)
    ax.axis('off')
    fig.patch.set_alpha(0)
    ax.patch.set_alpha(0)
    gx = np.linspace(30, DESIGN_W - 30, GX)
    gy = np.linspace(40, DESIGN_H - 20, GY)
    levels = [0.045, 0.10, 0.17, 0.26, 0.38, 0.52, 0.68]
    fills = ['#efe7d7', '#eadfca', '#e3d5ba', '#dbc8a8', '#d1b993', '#c5a980', '#b7976d']
    ax.contourf(gx, gy, dens, levels=levels, colors=fills, alpha=0.66, antialiased=True)
    ax.contour(gx, gy, dens, levels=levels, colors='#8d7050', linewidths=0.65, alpha=0.32)
    ax.contour(gx, gy, dens, levels=[0.022, 0.03], colors='#9b8160', linewidths=0.5, alpha=0.20, linestyles='dashed')
    out_path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(out_path, transparent=True, dpi=100)
    plt.close(fig)


def main():
    items = json.loads(DATA.read_text(encoding='utf-8'))
    n = len(items)
    defs, cats, cat_key = build_categories(items)
    J, Q = len(cats), len(defs)
    Z = np.zeros((n, J), dtype=np.float64)
    for i, x in enumerate(items):
        for key, fn in defs:
            Z[i, cat_key[(key, fn(x))]] = 1.0

    projections = {}
    for dim in PRIMARY_DIMS:
        proj = build_projection(items, Z, defs, cats, cat_key, dim)
        projections[dim] = proj
        write_terrain(proj['points'], ROOT / proj['terrain'])
        print(
            'wrote', dim,
            'explained', proj['varianceExplainedPct'],
            f"{len(proj['points'])} pts", f"{len(proj['anchors'])} anchors",
            'terrain', f"{(ROOT / proj['terrain']).stat().st_size // 1024} KB",
        )

    payload = {
        'method': 'weighted MCA on six categorical dimensions; the active (color) dimension is weighted 2x; '
                  'second display axis uses signed power 0.60 compression for readability',
        'anchorMethod': 'count-weighted centroid of projected records carrying the category, in display coordinates',
        'primaryWeight': PRIMARY_WEIGHT,
        'primaryDims': PRIMARY_DIMS,
        'design': [DESIGN_W, DESIGN_H],
        'projections': projections,
    }
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=1), encoding='utf-8')
    print('wrote', OUT_JSON.relative_to(ROOT), f'{OUT_JSON.stat().st_size // 1024} KB')



if __name__ == '__main__':
    main()
