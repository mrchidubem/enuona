"""Enuona design tokens: one source, three outputs.

Writes, under site/public/design/:
  tokens/primitives.tokens.json, tokens/light.tokens.json, tokens/dark.tokens.json  (DTCG Format Module 2025.10)
  tokens.css   CSS custom properties used by every Enuona surface in this repository
  tokens.js    the same tokens for the specification page to render its tables from
Run: python -P -E build-tokens.py
"""
import json
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "site", "public", "design")

PRIM = {
    "neutral": {"0": "#ffffff", "25": "#fbfbfa", "50": "#f6f6f4", "100": "#ededea", "200": "#e0e0db", "300": "#c9c9c3", "400": "#a3a39c", "500": "#6f6f69", "600": "#5e5e59", "700": "#45453f", "800": "#2c2c29", "900": "#1b1b19", "950": "#121211"},
    "graphite": {"100": "#ececee", "200": "#b9bac0", "300": "#a6a7ad", "400": "#8b8c93", "500": "#6b6c73", "600": "#4a4b52", "700": "#33343a", "750": "#26272c", "800": "#1c1d21", "850": "#1a1b1e", "900": "#16171a", "950": "#0f1012"},
    "indigo": {"50": "#eef0f8", "100": "#dce1f1", "200": "#b9c2e2", "300": "#8e9bcb", "400": "#6474b0", "500": "#45559a", "600": "#354482", "700": "#2b3a67", "800": "#222e52", "900": "#19213b"},
    "laterite": {"100": "#f7e6de", "300": "#e8a07f", "400": "#e07a4f", "500": "#c2552d", "900": "#2b1a13"},
    "green": {"100": "#e4f1eb", "400": "#4fb389", "600": "#1e7f5c", "900": "#14271f"},
    "amber": {"100": "#f8eedb", "400": "#e6b450", "700": "#9a5b00", "900": "#2a2111"},
    "orange": {"400": "#f08a3e", "700": "#a84d0c"},
    "red": {"100": "#f9e6e3", "400": "#f0605d", "600": "#c0392b", "900": "#2c1715"},
    "teal": {"400": "#6fb7c9", "700": "#1d6b7c"},
}

# semantic token -> (css variable, light alias, dark alias, description)
SEM = [
    ("bg.canvas", "--bg", "neutral.50", "graphite.950", "Page and app background"),
    ("bg.surface", "--surface", "neutral.0", "graphite.900", "Cards, panels, table bodies"),
    ("bg.raised", "--raised", "neutral.25", "graphite.850", "Hover rows, raised panels"),
    ("bg.sunken", "--sunk", "neutral.100", "graphite.800", "Inputs wells, selected nav, segmented tracks"),
    ("border.default", "--line", "neutral.200", "graphite.750", "Hairlines between regions"),
    ("border.strong", "--line-2", "neutral.300", "graphite.700", "Control borders"),
    ("text.primary", "--text", "neutral.900", "graphite.100", "Body and titles"),
    ("text.secondary", "--text-2", "neutral.700", "graphite.200", "Supporting text"),
    ("text.tertiary", "--muted", "neutral.600", "graphite.400", "Labels, captions, metadata"),
    ("text.quaternary", "--faint", "neutral.500", "graphite.400", "Group labels, placeholders"),
    ("action.primary", "--brand", "indigo.700", "indigo.300", "Primary buttons, links, selection"),
    ("action.primary-hover", "--brand-hover", "indigo.800", "indigo.200", "Primary hover and pressed"),
    ("action.primary-soft", "--brand-soft", "indigo.50", "indigo.900", "Selected backgrounds"),
    ("action.on-primary", "--on-brand", "neutral.0", "neutral.950", "Text and icons on primary"),
    ("focus.ring", "--focus", "indigo.500", "indigo.300", "Keyboard focus outline, 2 px"),
    ("status.success", "--ok", "green.600", "green.400", "Entered, paid, online, done"),
    ("status.success-soft", "--ok-soft", "green.100", "green.900", "Success backgrounds"),
    ("status.warning", "--warn", "amber.700", "amber.400", "Expiring, late, low power"),
    ("status.warning-soft", "--warn-soft", "amber.100", "amber.900", "Warning backgrounds"),
    ("status.danger", "--bad", "red.600", "red.400", "Alarm, refused, owing"),
    ("status.danger-soft", "--bad-soft", "red.100", "red.900", "Danger backgrounds"),
    ("accent.brand", "--lat", "laterite.500", "laterite.400", "Brand mark and illustration only"),
    ("accent.brand-soft", "--lat-soft", "laterite.100", "laterite.900", "Illustration fills"),
    ("alarm.p1", "--p1", "red.600", "red.400", "Priority 1, life safety"),
    ("alarm.p2", "--p2", "orange.700", "orange.400", "Priority 2, security breach"),
    ("alarm.p3", "--p3", "amber.700", "amber.400", "Priority 3, procedure"),
    ("alarm.p4", "--p4", "teal.700", "teal.400", "Priority 4, equipment"),
]

SPACE = [1, 2, 3, 4, 6, 8, 12, 16]  # x 4 px
RADIUS = {"sm": 6, "md": 10, "lg": 16, "full": 999}
FONTS = {"web": ["Geist", "system-ui", "sans-serif"], "mono": ["Geist Mono", "ui-monospace", "monospace"],
         "windows": ["Segoe UI Variable Text", "Segoe UI", "Geist", "system-ui", "sans-serif"],
         "ios": ["SF Pro Text", "-apple-system", "Inter", "system-ui", "sans-serif"], "android": ["Roboto", "system-ui", "sans-serif"]}
TYPE = {  # name: (family, size, line height px, weight, tracking px)
    "web.title-1": ("web", 22, 28, 600, -0.44), "web.title-2": ("web", 16, 24, 600, 0), "web.body": ("web", 14, 20, 400, 0), "web.label": ("web", 12, 16, 500, 0), "web.mono": ("mono", 13, 20, 500, 0),
    "windows.subtitle": ("windows", 20, 28, 600, 0), "windows.body-strong": ("windows", 14, 20, 600, 0), "windows.body": ("windows", 14, 20, 400, 0), "windows.caption": ("windows", 12, 16, 400, 0),
    "ios.large-title": ("ios", 34, 41, 700, 0.4), "ios.headline": ("ios", 17, 22, 600, -0.43), "ios.body": ("ios", 17, 22, 400, -0.43), "ios.footnote": ("ios", 13, 18, 400, -0.08),
    "android.headline-medium": ("android", 28, 36, 400, 0), "android.title-medium": ("android", 16, 24, 500, 0.15), "android.body-large": ("android", 16, 24, 400, 0.5), "android.label-large": ("android", 14, 20, 500, 0.1),
}
MOTION = {"fast": 120, "base": 200, "slow": 320}


def col(h, alpha=None):
    c = {"colorSpace": "srgb", "components": [round(int(h[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": h}
    if alpha is not None:
        c["alpha"] = alpha
    return c


def dim(v):
    return {"value": v, "unit": "px"}


def put(tree, path, leaf):
    *grp, last = path.split(".")
    for g in grp:
        tree = tree.setdefault(g, {})
    tree[last] = leaf


prim = {"color": {}, "space": {"$type": "dimension"}, "radius": {"$type": "dimension"}, "font": {"family": {"$type": "fontFamily"}}, "type": {"$type": "typography"},
        "duration": {"$type": "duration"}, "easing": {"$type": "cubicBezier", "standard": {"$value": [0.2, 0, 0, 1], "$description": "Every transition eases out"}},
        "shadow": {"$type": "shadow"}}
for fam, steps in PRIM.items():
    prim["color"][fam] = {"$type": "color", **{k: {"$value": col(v)} for k, v in steps.items()}}
for n in SPACE:
    prim["space"][str(n)] = {"$value": dim(n * 4)}
for k, v in RADIUS.items():
    prim["radius"][k] = {"$value": dim(v)}
for k, v in FONTS.items():
    prim["font"]["family"][k] = {"$value": v}
for k, (fam, size, lh, w, tr) in TYPE.items():
    put(prim["type"], k, {"$value": {"fontFamily": "{font.family.%s}" % fam, "fontSize": dim(size), "fontWeight": w, "letterSpacing": dim(tr), "lineHeight": round(lh / size, 4)}})
for k, v in MOTION.items():
    prim["duration"][k] = {"$value": {"value": v, "unit": "ms"}}
prim["shadow"]["overlay"] = {"$value": {"color": col("#1b1b19", 0.18), "offsetX": dim(0), "offsetY": dim(8), "blur": dim(24), "spread": dim(-8)}, "$description": "Menus, dialogs and sheets only"}


def sem(mode):
    t = {"$description": f"Enuona semantic colours, {mode} mode. Each aliases a primitive.", "color": {}}
    for path, var, light, dark, desc in SEM:
        put(t["color"], path, {"$type": "color", "$value": "{color.%s}" % (light if mode == "light" else dark), "$description": desc, "$extensions": {"ng.enuona.css": var}})
    return t


COMP = {
    "button.primary.background": ("color", "{color.action.primary}"), "button.primary.background-hover": ("color", "{color.action.primary-hover}"),
    "button.primary.text": ("color", "{color.action.on-primary}"), "button.secondary.border": ("color", "{color.border.strong}"),
    "button.radius": ("dimension", "{radius.sm}"), "button.height.web": ("dimension", {"value": 36, "unit": "px"}), "button.height.ios": ("dimension", {"value": 50, "unit": "px"}),
    "button.height.android": ("dimension", {"value": 48, "unit": "px"}), "button.height.gate": ("dimension", {"value": 60, "unit": "px"}),
    "field.border": ("color", "{color.border.strong}"), "field.border-error": ("color", "{color.status.danger}"), "field.height.web": ("dimension", {"value": 36, "unit": "px"}),
    "status.dot.size": ("dimension", {"value": 8, "unit": "px"}), "card.radius": ("dimension", "{radius.md}"), "card.border": ("color", "{color.border.default}"),
    "alarm.glyph.p1": ("color", "{color.alarm.p1}"), "alarm.glyph.p2": ("color", "{color.alarm.p2}"), "alarm.glyph.p3": ("color", "{color.alarm.p3}"), "alarm.glyph.p4": ("color", "{color.alarm.p4}"),
    "alarm.row.height": ("dimension", {"value": 76, "unit": "px"}), "alarm.blink.duration": ("duration", {"value": 1000, "unit": "ms"}),
    "target.minimum.web": ("dimension", {"value": 24, "unit": "px"}), "target.minimum.ios": ("dimension", {"value": 44, "unit": "px"}),
    "target.minimum.android": ("dimension", {"value": 48, "unit": "px"}), "target.minimum.gate": ("dimension", {"value": 56, "unit": "px"}),
}
comp = {"$description": "Enuona component tokens. Each aliases a semantic or primitive token, or fixes a platform size."}
for path, (typ, val) in COMP.items():
    put(comp, path, {"$type": typ, "$value": val})

os.makedirs(os.path.join(OUT, "tokens"), exist_ok=True)
light, dark = sem("light"), sem("dark")
for name, data in (("primitives", prim), ("light", light), ("dark", dark), ("components", comp)):
    with open(os.path.join(OUT, "tokens", f"{name}.tokens.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, indent=2)


def hexof(alias):
    fam, step = alias.split(".")
    return PRIM[fam][step]


css = ["/* Generated by design-system/build-tokens.py from tokens/*.tokens.json. Do not edit by hand. */", ":root {"]
for fam, steps in PRIM.items():
    css.append("  " + " ".join(f"--{fam}-{k}: {v};" for k, v in steps.items()))
css.append("  " + " ".join(f"--s{n}: {n * 4}px;" for n in SPACE))
css.append("  " + " ".join(f"--r-{k}: {v}px;" for k, v in RADIUS.items()))
css.append("  " + " ".join(f"--f-{k}: {', '.join(repr(x).replace(chr(39), chr(34)) if ' ' in x else x for x in v)};" for k, v in FONTS.items()))
css.append("  " + " ".join(f"--t-{k}: {v}ms;" for k, v in MOTION.items()) + " --ease: cubic-bezier(.2, 0, 0, 1);")
css.append("}")
for sel, idx, scheme in ((':root, [data-theme="light"]', 2, "light"), ('[data-theme="dark"]', 3, "dark")):
    css.append(sel + " {")
    css.append("  " + " ".join(f"{row[1]}: var(--{row[idx].replace('.', '-')});" for row in SEM))
    css.append(f"  color-scheme: {scheme};")
    css.append("}")
for dest in (os.path.join(OUT, "tokens.css"), os.path.join(OUT, "..", "tokens.css"), os.path.join(os.path.dirname(__file__), "..", "design", "tokens.css")):
    with open(dest, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(css) + "\n")

js = {"primitives": PRIM, "semantic": [{"token": p, "css": v, "light": l, "dark": d, "lightHex": hexof(l), "darkHex": hexof(d), "desc": desc} for p, v, l, d, desc in SEM],
      "type": {k: {"family": fam, "size": s, "line": lh, "weight": w, "tracking": tr} for k, (fam, s, lh, w, tr) in TYPE.items()}, "fonts": FONTS,
      "space": [n * 4 for n in SPACE], "radius": RADIUS, "motion": MOTION}
with open(os.path.join(OUT, "tokens.js"), "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Generated by design-system/build-tokens.py. */\nwindow.ENU_TOKENS = " + json.dumps(js) + ";\n")
print("tokens:", sum(len(v) for v in PRIM.values()), "primitive colours,", len(SEM), "semantic,", len(TYPE), "type styles")
