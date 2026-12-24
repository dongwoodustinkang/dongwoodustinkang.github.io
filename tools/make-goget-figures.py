#!/usr/bin/env python3
"""Draw the "Background" card pictures and the role scenario of the GoGet project (Korean and English SVGs).

Run from the repository root:  python3 tools/make-goget-figures.py
Edit the words in TEXT; only the Python standard library is needed.
Phones crop the sides of the wide pictures and the top and bottom of the narrow one,
so keep important parts about 60px away from those edges.
"""
from html import escape
from pathlib import Path

OUT = Path("assets/images/collab-ai-agent-hci-2024/background")
FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Helvetica Neue', Arial, sans-serif"

TEXT = {
    "ko": {
        "memory": "지난주에 하은님과 미팅한 기획안",
        "query": "기획안",
        "files": [("기획안_최종", "문서 · 3개월 전"), ("기획안_최종_수정", "드라이브 · 2개월 전"),
                  ("기획안 v2 (복사본)", "메일 첨부 · 5주 전"), ("신규 기획안 초안", "메신저 · 1개월 전")],
        "alerts": [("전체 공지", "사내 이벤트 투표가 시작됐어요"), ("이슈 트래커", "이슈 12건이 업데이트됐어요"),
                   ("하은", "오늘 3시까지 기획안 확인 부탁해요"), ("디자인 댓글", "새 댓글 8개가 달렸어요"),
                   ("자유 채널", "점심 메뉴 추천받아요")],
        "search": "검색어를 입력하세요",
        "roles": [("기획자", "날짜 · 문서"), ("개발자", "기능 · 요약"), ("디자이너", "시각 자료")],
    },
    "en": {
        "memory": "The plan I discussed with Haeun last week",
        "query": "plan",
        "files": [("plan_final", "Docs · 3 months ago"), ("plan_final_edited", "Drive · 2 months ago"),
                  ("plan v2 (copy)", "Email · 5 weeks ago"), ("new plan draft", "Chat · 1 month ago")],
        "alerts": [("Announcements", "Voting for the event is open"), ("Issue tracker", "12 issues were updated"),
                   ("Haeun", "Please review the plan by 3 PM"), ("Design comments", "8 new comments"),
                   ("Random", "Any lunch recommendations?")],
        "search": "Enter a keyword",
        "roles": [("Planner", "Dates · Docs"), ("Developer", "Features · Summaries"), ("Designer", "Visuals")],
    },
}


def rect(x, y, w, h, r=0, fill="#fff", extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {extra}/>'


def text(x, y, value, size=14, fill="#1d1d1f", weight=500, anchor="start"):
    return (f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{fill}" '
            f'text-anchor="{anchor}">{escape(value)}</text>')


def svg(w, h, body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w * 2}" height="{h * 2}" font-family="{FONT}" letter-spacing="-0.2">
<defs>
<radialGradient id="a" cx="0.02" cy="0.8" r="0.75"><stop stop-color="#ffbfa3"/><stop offset="1" stop-color="#ffbfa3" stop-opacity="0"/></radialGradient>
<radialGradient id="b" cx="1" cy="0.95" r="0.8"><stop stop-color="#ffe6a6"/><stop offset="1" stop-color="#ffe6a6" stop-opacity="0"/></radialGradient>
<linearGradient id="go" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff7f41"/><stop offset="1" stop-color="#ffa752"/></linearGradient>
<linearGradient id="line"><stop stop-color="#ff8a4c"/><stop offset="1" stop-color="#f3cf7c"/></linearGradient>
<filter id="s" x="-20%" y="-30%" width="140%" height="180%"><feDropShadow dx="0" dy="5" stdDeviation="9" flood-color="#c8683a" flood-opacity="0.13"/></filter>
</defs>
<rect width="{w}" height="{h}" fill="#fff7f1"/><rect width="{w}" height="{h}" fill="url(#a)"/><rect width="{w}" height="{h}" fill="url(#b)"/>
{body}
</svg>
'''


def memory(t):
    """What people remember (a thought bubble) against what keyword search returns."""
    out = [f'<g filter="url(#s)">{rect(196, 38, 384, 52, 26, "url(#go)")}'
           '<circle cx="212" cy="101" r="7" fill="#ff9049"/><circle cx="198" cy="116" r="4" fill="#ff9049"/></g>',
           text(388, 70, t["memory"], 17, "#fff", 600, "middle"),
           f'<g filter="url(#s)">{rect(100, 132, 480, 58, 29, "#fff", "stroke=\'url(#line)\' stroke-width=\'2.5\'")}</g>',
           '<circle cx="133" cy="159" r="7.5" fill="none" stroke="#86868b" stroke-width="2.2"/><path d="m138.5 164.5 6 6" stroke="#86868b" stroke-width="2.2" stroke-linecap="round"/>',
           text(156, 167, t["query"], 18, weight=600),
           '<circle cx="551" cy="161" r="19" fill="url(#go)"/>', text(551, 166, "Go", 14, "#fff", 600, "middle")]
    for i, (name, meta) in enumerate(t["files"]):
        y = 208 + i * 66
        out.append(f'<g opacity="{1 - i * 0.16:.2f}"><g filter="url(#s)">{rect(100, y, 480, 56, 14)}</g>'
                   + rect(116, y + 13, 24, 30, 5, ["#ffd9c4", "#ffe7b8", "#e4e4ea", "#ffd9c4"][i])
                   + "".join(rect(121, y + 21 + k * 6, 14 - k * 3, 2, 1, "#fff") for k in range(3))
                   + text(156, y + 34, name, 15, weight=600) + text(560, y + 34, meta, 13, "#86868b", 500, "end") + "</g>")
    return svg(680, 425, "\n".join(out))


def alerts(t):
    """One message that matters, buried among notifications that do not."""
    out = []
    for i, (sender, message) in enumerate(t["alerts"]):
        y = 38 + i * 71
        key = i == 2
        ring = "stroke='#ff7f41' stroke-width='2'" if key else ""
        out.append(f'<g opacity="{1 if key else 0.72}"><g filter="url(#s)">{rect(32, y, 300, 61, 16, "#fff", ring)}</g>'
                   + rect(45, y + 14, 33, 33, 17 if key else 9, "url(#go)" if key else ["#d5d5dc", "#c9cdd8", "", "#dcd5d0", "#d5d5dc"][i])
                   + text(61.5, y + 36, sender[0], 14, "#fff", 700, "middle")
                   + text(90, y + 27, sender, 13, weight=600) + text(90, y + 45, message, 12.5, "#6e6e73") + "</g>")
    out.append('<circle cx="330" cy="50" r="16" fill="#ff3b30"/>' + text(330, 54.5, "99+", 12, "#fff", 700, "middle"))
    return svg(364, 425, "\n".join(out))


def roles(t):
    """One search box for three jobs that look for different things."""
    out = [f'<g filter="url(#s)">{rect(190, 40, 300, 48, 24)}</g>',
           '<circle cx="217" cy="63" r="6.5" fill="none" stroke="#86868b" stroke-width="2"/><path d="m222 68 5 5" stroke="#86868b" stroke-width="2" stroke-linecap="round"/>',
           text(238, 69, t["search"], 14, "#86868b"),
           '<path d="M340 88v46M340 111H168q-14 0-14 14v9M340 111h172q14 0 14 14v9" fill="none" stroke="#ff9a62" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>']
    for i, (role, looks) in enumerate(t["roles"]):
        x = 67 + i * 187 - (0 if i != 1 else 1)
        out.append(f'<g filter="url(#s)">{rect(x, 138, 174, 238, 18)}</g>')
        out.append(text(x + 18, 169, role, 16, weight=600) + text(x + 18, 189, looks, 12.5, "#e8692c", 600))
        if i == 0:  # a calendar with one marked day, then two documents
            out += [rect(x + 18 + c * 20, 208 + r * 20, 15, 15, 4, "url(#go)" if (r, c) == (2, 3) else "#f1f1f4") for r in range(4) for c in range(7)]
            out += [rect(x + 18, 296 + k * 30, 18, 22, 4, "#ffd9c4") + rect(x + 44, 301 + k * 30, 90 - k * 22, 5, 2.5, "#d9d9de")
                    + rect(x + 44, 311 + k * 30, 56, 4, 2, "#ececf0") for k in range(2)]
        elif i == 1:  # code, then a short summary
            out.append(rect(x + 18, 208, 138, 82, 10, "#2a2523"))
            out += [rect(x + 30 + ind, 222 + k * 14, w, 5, 2.5, c) for k, (ind, w, c) in enumerate(
                [(0, 62, "#ff9a62"), (12, 84, "#8d8480"), (12, 54, "#ffd68a"), (0, 34, "#ff9a62")])]
            out += [f'<circle cx="{x + 22}" cy="{310 + k * 18}" r="3" fill="#ff8a4c"/>' + rect(x + 33, 307.5 + k * 18, w, 5, 2.5, "#d9d9de") for k, w in enumerate((112, 88, 100))]
        else:  # picture tiles
            for tx, ty, w, h, c in ((0, 0, 66, 84, "#ffd0b5"), (72, 0, 66, 52, "#ffe6a6"), (72, 58, 66, 90, "#ffb48e"), (0, 90, 66, 58, "#ffe9dc")):
                bx, by = x + 18 + tx, 208 + ty
                out.append(rect(bx, by, w, h, 9, c) + f'<circle cx="{bx + 17}" cy="{by + 17}" r="6" fill="#fff"/>'
                           f'<path d="M{bx + 10} {by + h - 10}l16-17 11 11 8-8 12 14z" fill="#fff" opacity=".85"/>')
    return svg(680, 425, "\n".join(out))


# ── Role scenario: how a changed document reaches each role ──
# One picture per tab: the full flow, then the same flow with only one role in color.
SCENARIO = {
    "ko": {
        "roles": ["기획자", "디자이너", "개발자"], "change": "제품 요구사항 변경",
        "extract": "변경된 문서 내용 추출",
        "ask": ["“최근 업데이트된 요구사항 문서 파일로 찾아줘”", "“문서에서 변경된 사항 요약해줘”"],
        "reply": ["변경된 Notion 문서 전송", "변경된 Notion 문서 전송 및 요약"],
        "note": [["Figma 디자인 파일 안에서", "변경된 Notion 문서 내용 불러옴"], ["Jira에 업데이트되기 전에도", "주요 요건만 빠르게 확인"]],
        "data": ["업무 문서 데이터 수집", "팀 내 공유 문서를 수집하고", "추가 정보·이력을 태깅해", "DB에 저장"],
    },
    "en": {
        "roles": ["Planner", "Designer", "Developer"], "change": "Requirements changed",
        "extract": "Extract changes",
        "ask": ["“Find the latest requirements document”", "“Summarize what changed in the doc”"],
        "reply": ["Send the updated doc", "Send doc and summary"],
        "note": [["Opens the updated Notion doc", "inside the Figma file"], ["Shows the key requirements", "before Jira is updated"]],
        "data": ["Collects work documents", "Gathers shared docs,", "tags details and history,", "and stores them in a DB"],
    },
}
ORANGE, GRAY = "#ff7a3d", "#7a7a80"


def number(x, y, n, fill, r=8):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>' + text(x, y + r * 0.46, str(n), r * 1.3, "#fff", 700, "middle")


def person(cx, cy, r, tint):
    clip = f"p{int(cx)}{int(cy)}"
    return (f'<clipPath id="{clip}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath><g clip-path="url(#{clip})">'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{tint}"/><circle cx="{cx}" cy="{cy - r * 0.18}" r="{r * 0.34}" fill="#fff"/>'
            f'<ellipse cx="{cx}" cy="{cy + r * 0.9}" rx="{r * 0.66}" ry="{r * 0.62}" fill="#fff"/></g>')


def tool(x, y, s, i):
    """The app each role works in: Notion, Figma, Jira."""
    k = s / 52
    if i == 0:
        mark = rect(x + 1, y + 1, s - 2, s - 2, 12 * k, "#fff", f'stroke="#1d1d1f" stroke-width="{2.4 * k}"') + text(x + s / 2, y + s * 0.69, "N", 28 * k, "#1d1d1f", 700, "middle").replace("<text", '<text font-family="Georgia, serif"', 1)
    elif i == 1:
        u = 9 * k
        cx, top = x + s / 2, y + s / 2 - 1.5 * 2 * u * 0.78
        h = 2 * u * 0.78
        left = lambda row, c: f'<path d="M{cx} {top + row * h}h{-h / 2}a{h / 2} {h / 2} 0 0 0 0 {h}h{h / 2}z" fill="{c}"/>'
        mark = (rect(x, y, s, s, 12 * k, "#14141c") + left(0, "#f24e1e") + left(1, "#a259ff")
                + f'<path d="M{cx} {top}h{h / 2}a{h / 2} {h / 2} 0 0 1 0 {h}h{-h / 2}z" fill="#ff7262"/><circle cx="{cx + h / 2}" cy="{top + 1.5 * h}" r="{h / 2}" fill="#1abcfe"/>'
                + f'<path d="M{cx} {top + 2 * h}h{-h / 2}a{h / 2} {h / 2} 0 1 0 {h / 2} {h / 2}z" fill="#0acf83"/>')
    else:
        step = lambda dx, dy, c: f'<path d="M{x + (24 + dx) * k} {y + (12 + dy) * k}h{16 * k}v{16 * k}a{7 * k} {7 * k} 0 0 1 {-7 * k} {-7 * k}v{-2 * k}h{-2 * k}a{7 * k} {7 * k} 0 0 1 {-7 * k} {-7 * k}z" fill="{c}"/>'
        mark = rect(x, y, s, s, 12 * k, "#fff", 'stroke="#e4e4e8"') + step(-14, 14, "#1558bc") + step(-7, 7, "#1868db") + step(0, 0, "#2684ff")
    bx, by, r = x + s - 2 * k, y + s - 2 * k, 11 * k
    return (mark + f'<circle cx="{bx}" cy="{by}" r="{r}" fill="{ORANGE}" stroke="#f6f6f7" stroke-width="{2 * k}"/>'
            f'<path d="M{bx - r * .36} {by + r * .36}L{bx + r * .34} {by - r * .34}M{bx - r * .16} {by - r * .36}H{bx + r * .36}V{by + r * .16}" fill="none" stroke="#fff" stroke-width="{1.8 * k}" stroke-linecap="round"/>')


def width(value, size):
    """A rough text width: Korean letters are about as wide as they are tall, Latin ones about half."""
    return sum(size * (0.9 if ord(c) > 0x1100 and c not in "“”’" else 0.3 if c in " “”’.·il" else 0.56) for c in value)


def on_line(cx, y, value, n, fill, pill):
    """A numbered label that interrupts the line it sits on."""
    w = width(value, 13.5) + 44
    back = rect(cx - w / 2, y - 16, w, 32, 9, "#ffeadf") if pill else rect(cx - w / 2, y - 12, w, 24, 0, "#f6f6f7")
    return back + number(cx - w / 2 + 18, y, n, fill) + text(cx - w / 2 + 32, y + 4.8, value, 13.5, "#e2571b" if pill else "#3a3a3f", 600)


def frame(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="{FONT}" letter-spacing="-0.2">'
            f'{rect(0, 0, w, h, 24, "#f6f6f7")}{body}</svg>\n')


def scenario(t, active=None):
    ys = [92, 250, 408]
    tints = ["#ffc3a3", "#ffd98f", "#b9c6e6"]
    groups = [[], [], []]
    for i, y in enumerate(ys):
        groups[i] += [person(66, y - 6, 32, tints[i]), text(66, y + 48, t["roles"][i], 15, weight=600, anchor="middle"),
                      f'<path d="M108 {y - 6}h56" stroke="#a9a9b0" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>', tool(174, y - 32, 52, i)]
    agent_x, agent_y = 712, 250
    head = lambda x, y, d, c: f'<path d="{ {"left": f"M{x} {y}l11-6v12z", "right": f"M{x} {y}l-11-6v12z", "down": f"M{x} {y}l-6-11h12z", "up": f"M{x} {y}l-6 11h12z"}[d] }" fill="{c}"/>'
    change_w = width(t["change"], 13.5) + 28
    groups[0] += [f'<path d="M246 {ys[0] - 6}H{agent_x - 14}q14 0 14 14V176" fill="none" stroke="{GRAY}" stroke-width="2"/>', head(agent_x, 186, "down", GRAY),
                  rect(256, ys[0] - 23, change_w, 34, 8, "#4a4a50"), text(256 + change_w / 2, ys[0] - 1, t["change"], 13.5, "#fff", 600, "middle"),
                  on_line(545, ys[0] - 6, t["extract"], 1, "#4a4a50", False)]
    for i in (1, 2):
        top, low = ys[i] - 20, ys[i] + 14
        ask, ask_w = t["ask"][i - 1], width(t["ask"][i - 1], 13.5) + 40
        if i == 1:
            groups[i] += [f'<path d="M248 {top}H632" stroke="#a9a9b0" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>', head(644, top, "right", "#a9a9b0"),
                          f'<path d="M644 {low}H254" stroke="{ORANGE}" stroke-width="2"/>']
        else:
            groups[i] += [f'<path d="M248 {top}H{agent_x - 30}q14 0 14-14V328" fill="none" stroke="#a9a9b0" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/>', head(agent_x - 16, 316, "up", "#a9a9b0"),
                          f'<path d="M{agent_x + 16} 316V{low - 14}q0 14-14 14H254" fill="none" stroke="{ORANGE}" stroke-width="2"/>']
        groups[i] += [head(246, low, "left", ORANGE), rect(260, top - 12, ask_w, 24, 0, "#f6f6f7"), number(272, top, i + 1, "#4a4a50"), text(286, top + 4.8, ask, 13.5, "#3a3a3f", 600),
                      on_line(545, low, t["reply"][i - 1], i + 1, ORANGE, True)]
        groups[i] += [text(262, low + 26 + k * 18, line, 12.5, "#6e6e73") for k, line in enumerate(t["note"][i - 1])]
    body = "".join(f'<g opacity="{1 if active in (None, i) else 0.2}">{"".join(g)}</g>' for i, g in enumerate(groups))
    body += (f'<circle cx="{agent_x}" cy="{agent_y}" r="58" fill="{ORANGE}"/>' + text(agent_x, agent_y - 3, "Go↗Get", 19, "#fff", 700, "middle") + text(agent_x, agent_y + 19, "AI Agent", 16, "#fff", 600, "middle")
             + rect(784, 204, 176, 94, 12, "#ffeadf") + text(797, 227, t["data"][0], 13, "#e2571b", 700)
             + "".join(text(797, 247 + k * 18, line, 11.5, "#c9571f") for k, line in enumerate(t["data"][1:]))
             + text(797, 318, "Notion, Confluence,", 11, "#86868b") + text(797, 333, "Google Workspace", 11, "#86868b"))
    return frame(980, 500, body)


def scenario_mobile(t, active=None):
    """Stacked for phones; drawn 600 wide and shown at about 330, so 24 here is about 13 on screen."""
    out, tints = [], ["#ffc3a3", "#ffd98f", "#b9c6e6"]
    heights, y = [178, 250, 250], 20
    for i, h in enumerate(heights):
        g = [rect(20, y, 560, h, 22), person(68, y + 50, 30, tints[i]), text(114, y + 59, t["roles"][i], 27, weight=600), tool(500, y + 22, 54, i)]
        if i == 0:
            w = width(t["change"], 23) + 36
            g += [rect(40, y + 104, w, 48, 11, "#4a4a50"), text(40 + w / 2, y + 136, t["change"], 23, "#fff", 600, "middle"),
                  text(40 + w + 16, y + 136, "→", 24, GRAY), text(40 + w + 50, y + 136, t["extract"], 22, "#3a3a3f", 600)]
        else:
            g += [number(54, y + 122, i + 1, "#4a4a50", 13), text(78, y + 130, t["ask"][i - 1], 22, "#3a3a3f", 600),
                  rect(40, y + 146, 520, 46, 11, "#ffeadf"), number(62, y + 169, i + 1, ORANGE, 13), text(86, y + 177, t["reply"][i - 1], 23, "#e2571b", 600),
                  text(42, y + 224, " ".join(t["note"][i - 1]), 20, "#6e6e73")]
        out.append(f'<g opacity="{1 if active in (None, i) else 0.25}">{"".join(g)}</g>')
        y += h + 14
    out += [rect(20, y, 560, 128, 22, ORANGE), text(300, y + 46, "Go↗Get AI Agent", 29, "#fff", 700, "middle"),
            text(300, y + 80, " ".join(t["data"][1:3]), 21, "#fff", 500, "middle"), text(300, y + 108, t["data"][3], 21, "#fff", 500, "middle")]
    return frame(600, y + 148, "".join(out))


OUT.mkdir(parents=True, exist_ok=True)
ROLES_OUT = OUT.parent / "scenario"
ROLES_OUT.mkdir(exist_ok=True)
for lang, words in SCENARIO.items():
    for name, active in (("all", None), ("planner", 0), ("designer", 1), ("developer", 2)):
        for suffix, draw in (("", scenario), ("-mobile", scenario_mobile)):
            path = ROLES_OUT / f"{name}{suffix}.{lang}.svg"
            path.write_text(draw(words, active), encoding="utf-8")
            print(path)
for lang, words in TEXT.items():
    for name, draw in (("keyword-memory", memory), ("notifications", alerts), ("roles", roles)):
        path = OUT / f"{name}.{lang}.svg"
        path.write_text(draw(words), encoding="utf-8")
        print(path)
