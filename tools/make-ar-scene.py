"""Build the Home page AR scene: a vending machine on snow with snowy mountains behind it.

No packages needed. Run from the repository root:
    python3 tools/make-ar-scene.py
Writes assets/models/vending-snow.glb (glTF 2.0 binary, Android / WebXR) and
assets/models/vending-snow.usdz (USD, iPhone and iPad AR Quick Look). Units are meters, +Y is up,
and the vending machine faces +Z (towards the viewer). The model is low-poly and
flat-shaded on purpose; every colored part is a box, cylinder, cone, sphere, or
height-field mountain built below, so shapes and colors can be tweaked here.
"""
import json
import math
import random
import struct
import zlib
from pathlib import Path

MODELS = Path(__file__).resolve().parent.parent / "assets" / "models"
OUT = MODELS / "vending-snow.glb"
OUT_USDZ = MODELS / "vending-snow.usdz"


# ── Materials ────────────────────────────────────────────────────────────────
def srgb_to_linear(channel):
    c = channel / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def color(hex_code, alpha=1.0):
    hex_code = hex_code.lstrip("#")
    return [round(srgb_to_linear(int(hex_code[i:i + 2], 16)), 5) for i in (0, 2, 4)] + [alpha]


MATERIALS = {
    "snow":        {"color": color("#f3f6fa"), "rough": 0.95},
    "snow_shade":  {"color": color("#dfe7f1"), "rough": 0.95},
    "rock":        {"color": color("#5f6f86"), "rough": 0.9},
    "rock_dark":   {"color": color("#4a586c"), "rough": 0.9},
    "body":        {"color": color("#f4f5f7"), "rough": 0.45},
    "body_blue":   {"color": color("#1d5fd0"), "rough": 0.4},
    "trim":        {"color": color("#2d3340"), "rough": 0.6},
    "plinth":      {"color": color("#3a3f4a"), "rough": 0.7},
    "display_bg":  {"color": color("#e8f0ff"), "rough": 0.6, "emissive": color("#5a6b8c")[:3]},
    "shelf":       {"color": color("#b9c3d3"), "rough": 0.5},
    "button":      {"color": color("#3d8bff"), "rough": 0.4, "emissive": color("#1c4fb8")[:3]},
    "glass":       {"color": color("#cfe3ff", 0.16), "rough": 0.05, "blend": True},
    "slot":        {"color": color("#1a1d23"), "rough": 0.6},
    "lamp_red":    {"color": color("#e53935"), "rough": 0.35, "emissive": color("#b3201c")[:3]},
    "can_lid":     {"color": color("#c9ced6"), "rough": 0.3, "metal": 0.8},
    "can_red":     {"color": color("#e53935"), "rough": 0.35, "metal": 0.2},
    "can_orange":  {"color": color("#fb8c00"), "rough": 0.35, "metal": 0.2},
    "can_yellow":  {"color": color("#fdd835"), "rough": 0.35, "metal": 0.2},
    "can_green":   {"color": color("#43a047"), "rough": 0.35, "metal": 0.2},
    "can_teal":    {"color": color("#00897b"), "rough": 0.35, "metal": 0.2},
    "can_blue":    {"color": color("#1e88e5"), "rough": 0.35, "metal": 0.2},
    "can_white":   {"color": color("#fafafa"), "rough": 0.35, "metal": 0.2},
    "can_brown":   {"color": color("#6d4c41"), "rough": 0.35, "metal": 0.2},
    "pine":        {"color": color("#2f5d50"), "rough": 0.85},
    "trunk":       {"color": color("#5d4037"), "rough": 0.9},
}

# material name -> flat list of (position, normal) triangles
triangles = {name: [] for name in MATERIALS}


# ── Geometry helpers (flat shading: every triangle gets its own face normal) ──
def sub(a, b): return (a[0] - b[0], a[1] - b[1], a[2] - b[2])
def cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def add_tri(material, a, b, c, outward=None):
    """Add a triangle wound counter-clockwise as seen from `outward`.
    outward: a point inside the shape (normal points away from it), or "up" for height fields."""
    n = cross(sub(b, a), sub(c, a))
    length = math.sqrt(dot(n, n))
    if length < 1e-12:
        return
    n = (n[0] / length, n[1] / length, n[2] / length)
    if outward == "up":
        flip = n[1] < 0
    else:
        centroid = ((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3)
        flip = dot(n, sub(centroid, outward)) < 0
    if flip:
        b, c = c, b
        n = (-n[0], -n[1], -n[2])
    triangles[material].append((a, b, c, n))


def box(material, center, size):
    cx, cy, cz = center
    hx, hy, hz = size[0] / 2, size[1] / 2, size[2] / 2
    v = [(cx + sx * hx, cy + sy * hy, cz + sz * hz) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    for a, b, c, d in faces:
        add_tri(material, v[a], v[b], v[c], center)
        add_tri(material, v[a], v[c], v[d], center)


def cylinder(material, base_center, radius, height, segments=16, cap_material=None, top_radius=None):
    """Upright cylinder (or cone/frustum when top_radius differs) standing on base_center."""
    x, y, z = base_center
    top_radius = radius if top_radius is None else top_radius
    inside = (x, y + height / 2, z)
    ring = lambda r, h: [(x + r * math.cos(2 * math.pi * i / segments), y + h,
                          z + r * math.sin(2 * math.pi * i / segments)) for i in range(segments)]
    bottom, top = ring(radius, 0), ring(top_radius, height)
    for i in range(segments):
        j = (i + 1) % segments
        add_tri(material, bottom[i], bottom[j], top[j], inside)
        if top_radius > 0:
            add_tri(material, bottom[i], top[j], top[i], inside)
        add_tri(material, (x, y, z), bottom[j], bottom[i], inside)
        if top_radius > 0:
            add_tri(cap_material or material, (x, y + height, z), top[i], top[j], inside)


def ellipsoid(material, center, radii, lat=5, lon=10):
    cx, cy, cz = center
    pt = lambda i, j: (cx + radii[0] * math.sin(math.pi * i / lat) * math.cos(2 * math.pi * j / lon),
                       cy + radii[1] * math.cos(math.pi * i / lat),
                       cz + radii[2] * math.sin(math.pi * i / lat) * math.sin(2 * math.pi * j / lon))
    for i in range(lat):
        for j in range(lon):
            a, b, c, d = pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)
            add_tri(material, a, b, c, center)
            add_tri(material, a, c, d, center)


def mountain(center, radius, height, seed, rings=7, segments=16):
    """Low-poly peak: a jittered polar height field, snow above a ragged snow line."""
    rng = random.Random(seed)
    cx, cz = center
    angle_jitter = [rng.uniform(-0.25, 0.25) for _ in range(segments)]
    grid = [[(cx, height, cz)]]
    for r in range(1, rings + 1):
        t = r / rings
        row = []
        for s in range(segments):
            a = 2 * math.pi * (s + angle_jitter[s] * (r < rings)) / segments
            rr = radius * t * (1 + (rng.uniform(-0.08, 0.08) if r < rings else 0))
            h = 0.0 if r == rings else height * (1 - t) ** 1.15 * (1 + rng.uniform(-0.12, 0.12))
            row.append((cx + rr * math.cos(a), h, cz + rr * math.sin(a)))
        grid.append(row)

    def material_for(a, b, c):
        y = (a[1] + b[1] + c[1]) / 3
        snow_line = height * (0.5 + rng.uniform(-0.08, 0.06))
        if y > snow_line:
            return "snow" if rng.random() > 0.18 else "snow_shade"
        return "rock" if rng.random() > 0.3 else "rock_dark"

    for s in range(segments):
        n = (s + 1) % segments
        a, b, c = grid[0][0], grid[1][s], grid[1][n]
        add_tri(material_for(a, b, c), a, b, c, "up")
    for r in range(1, rings):
        for s in range(segments):
            n = (s + 1) % segments
            a, b, c, d = grid[r][s], grid[r + 1][s], grid[r + 1][n], grid[r][n]
            add_tri(material_for(a, b, c), a, b, c, "up")
            add_tri(material_for(a, c, d), a, c, d, "up")


def pine(base, height):
    x, z = base
    cylinder("trunk", (x, 0.03, z), 0.05, height * 0.18, segments=7)
    for k, (rad, frac) in enumerate(((0.42, 0.62), (0.32, 0.5), (0.22, 0.4))):
        y = 0.03 + height * (0.14 + 0.24 * k)
        cylinder("pine", (x, y, z), rad * height / 1.2, height * frac * 0.75, segments=8, top_radius=0)
    cylinder("snow", (x, 0.03 + height * 0.78, z), 0.09 * height / 1.2, height * 0.22, segments=8, top_radius=0)


# ── Scene ────────────────────────────────────────────────────────────────────
# Snowy ground: a wide, thin disc under everything (slightly lower than y=0 so feet rest on it).
cylinder("snow", (0, -0.03, -0.7), 3.4, 0.06, segments=40)

# Mountains behind the machine.
mountain((0.0, -2.0), 2.1, 3.2, seed=7)
mountain((-1.75, -1.35), 1.45, 2.1, seed=11)
mountain((1.85, -1.55), 1.55, 2.45, seed=23)

# Vending machine (real size: 1.0 m wide, ~1.9 m tall), front face at z ≈ 0.96.
W, D, Z = 1.0, 0.72, 0.6
FRONT = Z + D / 2
box("plinth", (0, 0.04, Z), (0.96, 0.08, D - 0.04))
box("body", (0, 0.08 + 1.75 / 2, Z), (W, 1.75, D))
box("body_blue", (0, 1.74, Z), (W + 0.01, 0.18, D + 0.01))            # header band
box("body_blue", (-W / 2 + 0.03, 0.9, Z), (0.06 + 0.01, 1.6, D + 0.012))  # left side stripe
cylinder("lamp_red", (0.38, 1.74, FRONT + 0.005), 0.045, 0.012, segments=14)  # round lamp on the header (lies flat, see below)

# Display: backdrop, three shelves of cans, buttons, glass, and frame.
DX0, DX1, DY0, DY1 = -0.42, 0.42, 0.74, 1.62
box("display_bg", (0, (DY0 + DY1) / 2, FRONT + 0.005), (DX1 - DX0, DY1 - DY0, 0.01))
can_colors = ["can_red", "can_orange", "can_yellow", "can_green", "can_teal", "can_blue", "can_white", "can_brown"]
rng = random.Random(3)
for row, y in enumerate((1.36, 1.08, 0.80)):
    box("shelf", (0, y - 0.015, FRONT + 0.035), (DX1 - DX0, 0.02, 0.06))
    for i in range(7):
        x = -0.36 + i * 0.12
        mat = can_colors[(row * 3 + i) % len(can_colors)] if rng.random() > 0.15 else rng.choice(can_colors)
        cylinder(mat, (x, y, FRONT + 0.04), 0.038, 0.13, segments=14, cap_material="can_lid")
        box("button", (x, y - 0.045, FRONT + 0.068), (0.045, 0.014, 0.008))
box("glass", (0, (DY0 + DY1) / 2, FRONT + 0.075), (DX1 - DX0, DY1 - DY0, 0.004))
for (cx, cy, sx, sy) in ((0, DY1 + 0.02, DX1 - DX0 + 0.08, 0.04), (0, DY0 - 0.02, DX1 - DX0 + 0.08, 0.04),
                         (DX0 - 0.02, (DY0 + DY1) / 2, 0.04, DY1 - DY0), (DX1 + 0.02, (DY0 + DY1) / 2, 0.04, DY1 - DY0)):
    box("trim", (cx, cy, FRONT + 0.04), (sx, sy, 0.08))

# Lower front: coin/bill panel on the right, product pickup opening at the bottom.
box("trim", (0.3, 0.5, FRONT + 0.01), (0.22, 0.3, 0.02))
box("slot", (0.3, 0.58, FRONT + 0.022), (0.1, 0.015, 0.01))
box("slot", (0.3, 0.48, FRONT + 0.022), (0.03, 0.06, 0.01))
box("button", (0.3, 0.4, FRONT + 0.022), (0.08, 0.02, 0.01))
box("slot", (-0.08, 0.24, FRONT + 0.01), (0.66, 0.16, 0.02))
box("shelf", (-0.08, 0.26, FRONT + 0.022), (0.6, 0.1, 0.006))

# Snow on top of the machine: a slab plus a few soft lumps.
box("snow", (0, 1.855, Z), (W + 0.03, 0.05, D + 0.03))
for (lx, lz, r) in ((-0.25, Z - 0.1, 0.22), (0.2, Z + 0.12, 0.18), (0.32, Z - 0.18, 0.15)):
    ellipsoid("snow", (lx, 1.87, lz), (r, 0.06, r * 0.8))

# Pines on both sides.
for (px, pz, h) in ((-1.25, 0.35, 1.1), (-2.05, -0.35, 1.45), (1.3, 0.2, 1.25), (2.15, -0.55, 1.0), (-0.9, -0.6, 0.85)):
    pine((px, pz), h)

# The lamp was built as an upright disc; turn it to face +Z (rotate 90° about X around its center).
lamp = triangles["lamp_red"]
lx, ly, lz = 0.38, 1.74, FRONT + 0.005
rot = lambda p: (p[0], ly - (p[2] - lz), lz + (p[1] - ly))
triangles["lamp_red"] = [(rot(a), rot(b), rot(c), (n[0], -n[2], n[1])) for (a, b, c, n) in lamp]


# ── glTF 2.0 binary writer ───────────────────────────────────────────────────
def write_glb(path):
    binary = bytearray()
    buffer_views, accessors, primitives, materials = [], [], [], []

    def add_view(data, target):
        while len(binary) % 4:
            binary.append(0)
        buffer_views.append({"buffer": 0, "byteOffset": len(binary), "byteLength": len(data), "target": target})
        binary.extend(data)
        return len(buffer_views) - 1

    for name, spec in MATERIALS.items():
        tris = triangles[name]
        if not tris:
            continue
        material = {"name": name, "pbrMetallicRoughness": {
            "baseColorFactor": spec["color"], "metallicFactor": spec.get("metal", 0.0),
            "roughnessFactor": spec["rough"]}}
        if "emissive" in spec:
            material["emissiveFactor"] = spec["emissive"]
        if spec.get("blend"):
            material["alphaMode"] = "BLEND"
            material["doubleSided"] = True
        materials.append(material)

        positions = [p for (a, b, c, _) in tris for p in (a, b, c)]
        normals = [n for (*_, n) in tris for _ in range(3)]
        pos_view = add_view(b"".join(struct.pack("<3f", *p) for p in positions), 34962)
        nrm_view = add_view(b"".join(struct.pack("<3f", *n) for n in normals), 34962)
        mins = [min(p[i] for p in positions) for i in range(3)]
        maxs = [max(p[i] for p in positions) for i in range(3)]
        accessors.append({"bufferView": pos_view, "componentType": 5126, "count": len(positions),
                          "type": "VEC3", "min": mins, "max": maxs})
        accessors.append({"bufferView": nrm_view, "componentType": 5126, "count": len(normals), "type": "VEC3"})
        primitives.append({"attributes": {"POSITION": len(accessors) - 2, "NORMAL": len(accessors) - 1},
                           "material": len(materials) - 1})

    while len(binary) % 4:
        binary.append(0)
    gltf = {
        "asset": {"version": "2.0", "generator": "tools/make-ar-scene.py"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"name": "VendingMachineOnSnow", "mesh": 0}],
        "meshes": [{"name": "scene", "primitives": primitives}],
        "materials": materials,
        "accessors": accessors,
        "bufferViews": buffer_views,
        "buffers": [{"byteLength": len(binary)}],
    }
    json_chunk = json.dumps(gltf, separators=(",", ":")).encode()
    json_chunk += b" " * (-len(json_chunk) % 4)
    total = 12 + 8 + len(json_chunk) + 8 + len(binary)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<I4s", len(json_chunk), b"JSON") + json_chunk)
        f.write(struct.pack("<I4s", len(binary), b"BIN\x00") + bytes(binary))
    count = sum(len(t) for t in triangles.values())
    print(f"Wrote {path} ({total / 1024:.0f} KB, {count} triangles, {len(primitives)} materials)")


# ── USDZ writer (AR Quick Look) ──────────────────────────────────────────────
# A .usdz is an uncompressed zip whose files start on 64-byte boundaries; the scene
# inside is plain-text USD (usda) with one Mesh and one UsdPreviewSurface per material.
def usd_tuple(values):
    return "(" + ", ".join(f"{v:.5f}".rstrip("0").rstrip(".") if "." in f"{v:.5f}" else str(v) for v in values) + ")"


def build_usda():
    lines = ['#usda 1.0', '(', '    defaultPrim = "Root"', '    metersPerUnit = 1', '    upAxis = "Y"', ')', '',
             'def Xform "Root" (', '    kind = "component"', ')', '{', '    def Scope "Materials"', '    {']
    for name, spec in MATERIALS.items():
        if not triangles[name]:
            continue
        r, g, b, a = spec["color"]
        lines += [f'        def Material "{name}"', '        {',
                  f'            token outputs:surface.connect = </Root/Materials/{name}/Surface.outputs:surface>',
                  '            def Shader "Surface"', '            {',
                  '                uniform token info:id = "UsdPreviewSurface"',
                  f'                color3f inputs:diffuseColor = {usd_tuple((r, g, b))}',
                  f'                float inputs:roughness = {spec["rough"]}',
                  f'                float inputs:metallic = {spec.get("metal", 0.0)}',
                  f'                float inputs:opacity = {a}']
        if "emissive" in spec:
            lines.append(f'                color3f inputs:emissiveColor = {usd_tuple(spec["emissive"])}')
        lines += ['                token outputs:surface', '            }', '        }']
    lines.append('    }')
    for name, spec in MATERIALS.items():
        tris = triangles[name]
        if not tris:
            continue
        points = [p for (a, b, c, _) in tris for p in (a, b, c)]
        normals = [n for (*_, n) in tris for _ in range(3)]
        mins = [min(p[i] for p in points) for i in range(3)]
        maxs = [max(p[i] for p in points) for i in range(3)]
        lines += ['', f'    def Mesh "{name}_mesh" (', '        prepend apiSchemas = ["MaterialBindingAPI"]', '    )', '    {',
                  f'        float3[] extent = [{usd_tuple(mins)}, {usd_tuple(maxs)}]',
                  f'        int[] faceVertexCounts = [{", ".join("3" for _ in tris)}]',
                  f'        int[] faceVertexIndices = [{", ".join(str(i) for i in range(len(points)))}]',
                  f'        point3f[] points = [{", ".join(usd_tuple(p) for p in points)}]',
                  f'        normal3f[] normals = [{", ".join(usd_tuple(n) for n in normals)}] (',
                  '            interpolation = "faceVarying"', '        )',
                  '        uniform token subdivisionScheme = "none"',
                  f'        uniform bool doubleSided = {1 if spec.get("blend") else 0}',
                  f'        rel material:binding = </Root/Materials/{name}>', '    }']
    lines += ['}', '']
    return "\n".join(lines).encode()


def write_usdz(path):
    name = b"scene.usda"
    data = build_usda()
    crc = zlib.crc32(data) & 0xFFFFFFFF
    # Pad the local header's extra field so the file data starts at a multiple of 64 bytes.
    pad = (-(30 + len(name) + 4)) % 64
    extra = struct.pack("<HH", 0x1986, pad) + b"\0" * pad
    local = struct.pack("<IHHHHHIIIHH", 0x04034B50, 20, 0, 0, 0, 0, crc, len(data), len(data), len(name), len(extra))
    entry = local + name + extra
    assert len(entry) % 64 == 0
    central = struct.pack("<IHHHHHHIIIHHHHHII", 0x02014B50, 20, 20, 0, 0, 0, 0, crc, len(data), len(data),
                          len(name), 0, 0, 0, 0, 0, 0) + name
    end = struct.pack("<IHHHHIIH", 0x06054B50, 0, 0, 1, 1, len(central), len(entry) + len(data), 0)
    with open(path, "wb") as f:
        f.write(entry + data + central + end)
    print(f"Wrote {path} ({(len(entry) + len(data) + len(central) + len(end)) / 1024:.0f} KB)")


write_glb(OUT)
write_usdz(OUT_USDZ)
