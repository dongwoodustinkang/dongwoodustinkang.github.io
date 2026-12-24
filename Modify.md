# 홈페이지 수정 안내

이 사이트는 **HTML + CSS + JavaScript + Markdown**으로 구성된 정적 사이트입니다. 별도 빌드나 패키지 설치 없이 수정할 수 있습니다. 내용만 바꿀 때는 아래 표에 있는 파일부터 열면 됩니다.

## 1. 무엇을 어디서 수정하나요?

| 수정할 항목 | 파일 / 위치 |
| --- | --- |
| 자기소개 한국어 / 영어 | `index.html`의 `id="home-content"` |
| 이름, 프로필 사진, 이메일, 타임라인, 수상·장학금·자격증·어학, 하단 연락처 | `index.html` |
| 공통 메뉴 항목, CV 파일 경로, 프로젝트 분류 | `site-config.js` |
| 프로젝트 추가·삭제·목록 순서·분류·연도 | `projects/projects.json` |
| 프로젝트 제목·소속·링크·이미지·본문 | 해당 `projects/*.md`와 `projects/*.en.md` |
| 전체 색상, 기본 글꼴 | `styles.css` 상단의 `:root` |
| 홈 화면 간격, 사진 크기, 버튼, 타임라인 | `home.css` |
| 공통 헤더, 햄버거 메뉴, KR·EN 버튼 | `site-header.css` |
| 프로젝트 카드, 필터, 1열·2열 배치 | `works.css` |
| 상세 페이지 간격, 갤러리, 오른쪽 눈금 목차 | `project-page.css` |
| 본문 표, 코드 블록, 수식, 영상 스타일 | `project-markdown.css` |

CSS는 공통 → 페이지별 순서로 적용됩니다. 예전 디자인을 덮어쓰던 규칙은 정리했으므로, 새 규칙을 계속 덧붙이기보다 해당 파일의 기존 값을 수정해 주세요.

## 2. 수정한 화면 확인하기

HTML 파일을 더블 클릭해서 여는 `file://` 주소에서는 브라우저가 Markdown과 JSON 읽기를 차단할 수 있습니다. **로컬 미리보기 주소로 확인**하세요.

1. 터미널에서 저장소 폴더로 이동합니다.
2. 아래 명령을 실행합니다. Python 3가 필요합니다.

```sh
cd ~/dongwoodustinkang.github.io
python3 -m http.server 5173 --bind 127.0.0.1
```

3. 브라우저에서 <http://127.0.0.1:5173/>를 엽니다.
4. 파일을 저장한 뒤 브라우저를 새로고침합니다.
5. 서버를 종료하려면 실행한 터미널에서 `Ctrl+C`를 누릅니다.

이미 5173 포트의 서버가 실행 중이면 그 미리보기를 그대로 사용하면 됩니다. 다른 작업이 해당 포트를 사용한다면 `5174`처럼 다른 번호를 사용하세요.

내용 파일은 최신 버전을 확인하도록 요청합니다. CSS나 JavaScript 수정이 바로 보이지 않으면 강력 새로고침(`Cmd+Shift+R`)을 해 보세요. 배포 후에도 이전 파일이 보이는 경우 HTML의 해당 파일 경로 뒤 `?v=...` 값을 새 값으로 바꿉니다. 공통 파일은 세 HTML 모두에서 값을 맞춰 주세요.

## 3. 자기소개, 이름, 사진, 연락처

### 자기소개

- `index.html`의 `id="home-content"` 안에서 각 `<p>`를 수정합니다.
- 태그 안의 문구는 한국어, 같은 태그의 `data-en` 값은 영어입니다.

```html
<p data-en="First introduction paragraph.">첫 번째 소개 문단입니다.</p>
<p data-en="Second introduction paragraph.">두 번째 소개 문단입니다.</p>
```

문단을 추가할 때는 위의 `<p>...</p>` 한 줄을 복사해 한국어와 영어를 함께 입력합니다.

### 이름과 사진

`index.html`에서 다음 항목을 찾습니다.

- `id="home-title"`: 한국어 이름과 `data-en`의 영어 이름
- `class="profile-photo"`: `src`에 프로필 사진 경로
- `<title>`와 `<meta name="description">`: 탭 제목과 검색 설명

현재 프로필 사진 경로는 `assets/images/home-intro-540.jpeg`입니다. 파일을 다른 이름이나 확장자로 교체하면 `index.html`의 `src`도 함께 바꿔 주세요.

사진 크기·둥근 모서리는 `home.css`의 `.profile-photo`에서 바꿉니다. 이름을 변경하면 `language.js`의 홈 탭 제목 및 사진 설명, `project-detail.js`의 상세 탭 제목에 붙는 이름도 확인하세요.

### 사진 AR (휴대폰·태블릿)

이스터 에그입니다. AR을 지원하는 휴대폰·태블릿에서 프로필 사진을 누르면 자판기와 설산 3D 장면이 카메라 화면에 나타납니다. 사진에는 아무 표시도 없습니다. Android는 Scene Viewer(`assets/models/vending-snow.glb`), iPhone·iPad는 AR Quick Look(`assets/models/vending-snow.usdz`)으로 열립니다. 컴퓨터에서는 아무 동작도 하지 않고 관련 파일도 받지 않습니다.

- 3D 장면의 모양·색은 `tools/make-ar-scene.py`에서 바꾼 뒤 `python3 tools/make-ar-scene.py`를 실행하면 두 파일이 함께 다시 만들어집니다.
- 탭 동작은 `script.js`의 `initProfileAR`, 사진 버튼 스타일은 `home.css`의 `.profile-ar-trigger`에 있습니다.
- Android의 Scene Viewer는 공개 주소에서 모델을 내려받으므로 `localhost`가 아닌 배포된 사이트에서 확인하세요.

### 이메일과 소셜 링크

`index.html`의 `class="home-contact"`에서 이메일 주소와 화면에 보이는 문구를 바꿉니다. 아래 두 부분을 함께 수정하세요.

```html
<a href="mailto:hello@example.com">hello [at] example [dot] com</a>
```

하단의 `class="contact-links"`에는 GitHub·이메일·Threads·Medium·Google Scholar 링크가 있습니다. `href`가 실제 주소, `title`이 링크 이름입니다. Threads 주소는 `https://www.threads.com/@_dongwookang`입니다. 추가할 때 기존 `<a>...</a>` 하나를 복사해 주소·제목·아이콘을 변경하고, 제거할 때는 해당 `<a>...</a>` 전체를 삭제합니다.

## 4. 타임라인과 수상·자격증

이 항목들은 `index.html`에 있습니다. **태그 사이의 문구가 한국어, `data-en` 속성이 영어**입니다. 양쪽을 함께 고치면 KR·EN 전환 시 반영됩니다.

### 타임라인 추가·삭제·정렬

`class="career-list"` 안의 `<li class="career-entry">...</li>` 하나가 경력 한 항목입니다.

- 추가: 기존 `<li>...</li>` 전체를 복사하고 기간·기관·직책·설명을 변경
- 삭제: 해당 `<li>...</li>` 전체 삭제
- 순서: `<li>` 블록을 위아래로 이동

### 수상·자격증 항목 추가

`panel-awards`, `panel-scholarships`, `panel-certificates`, `panel-languages` 중 맞는 영역을 찾습니다. 그 안의 `<ul class="credential-list">`에 다음과 같은 항목을 넣습니다.

```html
<li class="credential-row">
  <div>
    <p class="credential-name" data-en="Award name">수상 이름</p>
    <p class="credential-org" data-en="Organization">기관 이름</p>
  </div>
  <time datetime="2026-09">2026/09</time>
</li>
```

`datetime`은 `2026`, `2026-09`, `2026-09-13` 형식입니다. 기간은 기존 장학금처럼 `<span class="credential-date">2024 - 2026</span>`으로 표시할 수 있습니다.

탭 자체를 추가하거나 삭제할 때는 **버튼과 연결된 패널을 함께** 변경합니다. 버튼의 `aria-controls="panel-example"`과 패널의 `id="panel-example"`, 패널의 `aria-labelledby="tab-example"`과 버튼의 `id="tab-example"`을 서로 맞추세요. 처음 표시할 탭만 `aria-selected="true"`, 해당 패널만 `hidden`을 생략합니다.

## 5. CV와 공통 메뉴

홈의 CV 버튼과 메뉴의 CV 링크는 데스크톱에서는 PDF를 새 탭으로 열고, 휴대폰과 태블릿에서는 `cv.html`을 엽니다. `cv.html`은 `site-config.js`의 `cv`에 적힌 PDF를 읽어 쪽마다 카드로 보여 줍니다. 쪽수 표시도 PDF에 맞춰 자동으로 바뀝니다. 위쪽 오른쪽은 공통 메뉴, 아래쪽 오른쪽 버튼은 페이지 링크 공유입니다.

```js
cv: "assets/pdf/dongwoo-kang-cv.pdf",
```

같은 파일 이름으로 PDF를 교체하면 경로를 바꾸지 않아도 됩니다. 다른 이름으로 저장했다면 `cv`만 수정하세요. 디자인은 `cv.css`, 동작은 `cv-page.js`에 있습니다.

`navigation` 배열이 공통 메뉴입니다. 배열 순서가 표시 순서입니다.

```js
{ key: "blog", label: "Blog", href: "https://example.com" },
```

추가할 때는 배열에 항목을 넣고, 제거할 때는 그 항목을 삭제합니다. `home`, `works`, `cv` 키는 현재 페이지 표시와 아이콘에 사용되므로 기존 항목의 키는 유지하세요. 새로운 일반 링크는 같은 탭에서 열립니다. 메뉴 디자인은 `site-header.css`, 메뉴 생성·열기·닫기는 `shared.js`에 있습니다. 메뉴는 아이콘으로 표시되며, 항목별 아이콘은 `shared.js`의 `NAV_ICONS`에서 `key` 이름으로 찾습니다. 아이콘이 없는 새 항목은 기본 링크 아이콘으로 표시되고, 마우스를 올리면 `label`이 표시됩니다.

## 6. 기존 프로젝트 수정하기

`projects/projects.json`에서 해당 프로젝트의 `content` 경로를 찾습니다. 예를 들어 다음 항목은 `projects/csi-project-2025.md`를 사용합니다.

```json
{
  "slug": "csi-project-2025",
  "category": "keti",
  "year": "2025",
  "content": "projects/csi-project-2025.md"
}
```

| 필드 | 의미 |
| --- | --- |
| `slug` | 상세 페이지 주소에 쓰는 고유 이름. 영문 소문자·숫자·하이픈 사용 |
| `category` | `keti` 또는 `personal` |
| `year` | Year 필터와 카드에 표시할 연도. 문자열로 작성 |
| `period` | (선택) 여러 해에 걸친 프로젝트의 기간. 예: `"2024-2025"`. 있으면 카드와 상세 페이지에 `year` 대신 표시되고, Year 필터에서는 기간 안의 모든 연도에 나타남. `year`는 기간 안의 연도로 둠 |
| `content` | 한국어 Markdown 파일의 저장소 기준 경로 |

카드의 제목·소속·썸네일은 Markdown 상단에서 가져옵니다. **JSON에 제목이나 썸네일을 중복해서 넣지 않습니다.** 썸네일은 `thumbnail:`에 적은 이미지 하나만 카드에 쓰이고, `## Show` 이미지는 상세 페이지 갤러리에만 쓰입니다. `thumbnail:`을 생략하면 `## Show`의 첫 번째 이미지를 원본 그대로 씁니다.

Markdown 맨 위의 `---` 사이가 기본 정보입니다. 일반 YAML 전체를 지원하는 것은 아니며 아래 형식을 사용하세요.

```md
---
title: "프로젝트 제목"
author: "Dongwoo Kang"
affiliation: "한국전자기술연구원(KETI)"
venue: "2026"
thumbnail: assets/images/my-project/thumbs/cover.webp
Links:
- Github: https://github.com/example/project
- Paper: https://example.com/paper
---
```

- `title`: 카드와 상세 페이지의 제목. 카드에서 줄을 바꿀 곳에 `\n`을 넣음(예: `"첫 줄.\n둘째 줄"`). 상세 페이지와 탭 제목에서는 한 칸 띄어쓰기로 표시
- 상세 페이지 제목 밑의 부제목: 본문에서 처음 나오는 `# 제목`(Head 1) 한 줄. 없으면 부제목을 표시하지 않음
- `affiliation`: 카드에 표시할 소속
- `thumbnail`: Works 카드와 Home 미리 불러오기에 쓰는 썸네일. 갤러리(`## Show`)에는 나오지 않음
- `author`, `venue`: 작성자·행사 기록용 정보. 현재 상세 화면에서는 별도로 표시하지 않음
- `Links`: 상세 페이지 상단 링크 버튼. 없으면 `Links:`와 하위 항목을 함께 생략 가능
- 버튼 추가·삭제: `- 이름: URL` 줄을 추가·삭제. 빈 URL은 버튼을 만들지 않음
- 카드 연도는 Markdown의 `venue`가 아니라 JSON의 `year`(또는 `period`)를 사용

## 7. 새 프로젝트 추가하기

1. `projects/project-template.md`를 복사해 `projects/my-project.md`로 저장합니다.
2. 같은 파일을 영어로 작성해 `projects/my-project.en.md`로 저장합니다.
3. 이미지는 `assets/images/my-project/` 폴더에 넣습니다.
4. Markdown의 제목·소속·링크·이미지 경로·본문을 수정합니다.
   - 썸네일은 `assets/images/my-project/thumbs/`에 따로 넣고 `thumbnail:`에 경로를 적습니다. 카드를 빨리 띄우려면 작은 WebP로 만듭니다. 예: `cwebp -q 80 -resize 1000 0 원본.png -o assets/images/my-project/thumbs/cover.webp` (움직이는 GIF는 `gif2webp -q 80 원본.gif -o assets/images/my-project/thumbs/cover.webp`)
5. `projects/projects.json` 배열에 아래 항목을 추가합니다.

```json
{
  "slug": "my-project",
  "category": "personal",
  "year": "2026",
  "content": "projects/my-project.md"
}
```

JSON 배열의 항목 사이에는 쉼표가 필요하고, **마지막 항목 뒤에는 쉼표를 넣지 않습니다.** 같은 `slug`를 두 번 사용하지 마세요. 영어 파일은 자동으로 `.en.md` 경로를 읽으므로 JSON에 별도로 등록하지 않습니다. 템플릿 파일 자체는 목록에 등록되어 있지 않아 화면에 나타나지 않습니다.

추가 후 <http://127.0.0.1:5173/projects.html>에서 카드를 확인합니다. 상세 주소는 `project-detail.html?slug=my-project`입니다.

### 순서 변경

`projects.json` 배열에서 항목 전체를 이동합니다. 표시 순서는 연도 자동 정렬이 아니라 **배열 순서**입니다. Year 필터의 연도 선택지만 최신순으로 정렬됩니다.

### 프로젝트 숨기기 / 제거

먼저 `projects.json`에서 해당 항목을 삭제하면 카드에서 사라집니다. 그 `slug`의 상세 주소는 더 이상 프로젝트를 표시하지 않습니다. 본문 파일을 남겨 두면 나중에 다시 등록할 수 있습니다.

완전히 정리하려면 해당 `.md`, `.en.md`, 이미지 폴더도 삭제합니다. 이미지가 다른 프로젝트에서 함께 사용되는지 먼저 검색하세요. `slug`나 파일 이름을 변경할 때는 기존에 공유한 상세 주소도 바뀐다는 점을 고려하세요.

### 분류 변경·추가

개인 프로젝트는 `"category": "personal"`, KETI 프로젝트는 `"category": "keti"`로 설정합니다. 다른 분류를 추가하려면 `site-config.js`의 `categories`에 아래처럼 추가한 다음 프로젝트의 `category`에 같은 `value`를 넣습니다.

```js
{ value: "new-category", ko: "새 분류", en: "New category" },
```

## 8. 프로젝트 본문 작성 규칙

### 이미지 갤러리

```md
## Show
assets/images/my-project/cover.png
assets/images/my-project/result.png
```

여기 적은 이미지는 상세 페이지 갤러리에만 쓰이며, 카드 썸네일은 상단의 `thumbnail:`로 따로 지정합니다. 이미지 순서대로 갤러리가 구성되고, 점 버튼 수도 자동으로 맞춰집니다. 이미지가 한 장이면 점 버튼을 숨기고, 이미지가 없으면 갤러리를 숨깁니다. 이미지를 교체·추가·제거할 때 한국어와 영어 파일 양쪽의 목록을 맞춰 주세요.

경로는 대소문자를 구분합니다. 저장소 루트 기준 `assets/images/...` 형식을 권장합니다. `../assets/images/...` 같은 상대 경로는 **Markdown 파일이 있는 폴더 기준**으로 해석합니다.

### 본문 제목과 오른쪽 목차

```md
## Problem Definition

#### 해결하려던 문제
본문을 작성합니다.

## Solution Process

#### 구현 방법
본문을 작성합니다.

## Contribution
내가 맡은 부분과 결과를 작성합니다.
```

- `## 제목`: 큰 본문 구간. 작성한 순서대로 표시
- `### 제목` 또는 `#### 제목`: 본문 내부의 소제목
- 제목을 추가하거나 제거하면 오른쪽 눈금 목차도 자동으로 변경
- `## 문제 정의`처럼 한국어 제목을 직접 사용해도 됨. 영어 파일에는 영어 제목 작성
- `Problem Definition`, `Solution Process`, `Contribution` 등 공통 제목은 한국어 화면에서 자동 번역. 대응 문구는 `language.js`의 `localizedSectionTitle`에서 수정

특별한 제목은 세 가지입니다.

| 제목 | 표시 방식 |
| --- | --- |
| `## Show` | 상단 갤러리 이미지 목록. 일반 본문에 표시하지 않음. 이미지 대신 `scene: goget` 한 줄을 넣으면 GoGet 스크롤 애니메이션을 표시(문구·타이밍은 `goget-scene.js`, 모양은 `goget-scene.css`) |
| `## Overview` | 본문 뒤의 ‘프로젝트 소개’ 문단 |
| `## Media` | ‘프로젝트 소개’ 뒤에 붙일 영상 등 |

그 밖의 `## 제목`은 일반 본문 구간이 됩니다. 예전의 숨겨진 Publications/BibTeX 전용 처리는 제거했습니다. 인용문이나 코드는 필요한 본문 구간에 직접 작성하세요.

### 지원하는 문법

```md
**굵게**, *기울임*, ==강조==, `짧은 코드`

[논문 보기](https://example.com/paper)

- 첫 번째 항목
- 두 번째 항목

1. 번호 항목
2. 번호 항목

> 형광 노란색 콜아웃
> 이어지는 줄은 같은 상자 안의 새 문단이 됩니다

![설명](assets/images/my-project/result.png)

| 항목 | 결과 |
| - | - |
| 정확도 | 95% |
```

`**굵게**`는 볼드체(font-weight 700)로 표시됩니다. 본문 링크는 파란색(`styles.css`의 `--link`)으로 표시되고 뒤에 `↗`가 자동으로 붙으므로 직접 입력하지 않습니다.

목록(`-`, `1.`)과 콜아웃(`>`)은 앞뒤에 빈 줄 한 칸 간격이 자동으로 들어갑니다. 빈 줄을 여러 개 넣어도 간격은 같습니다. 콜아웃 색은 `styles.css`의 `--accent-hover`이고, 빈 줄이 나오면 상자가 끝납니다. 번호는 1~3자리만 목록이 되므로 `2017. 문장`은 일반 문단으로 남습니다.

빈 줄은 문단을 나눌 뿐 간격을 늘리지 않습니다. 한 줄을 더 띄우려면 그 자리에 `<br>`만 있는 줄을 씁니다. 두 줄을 띄우려면 `<br>` 줄을 두 개 씁니다.

### 글 사이 이미지

본문 어느 구간에서든 이미지를 한 줄에 단독으로 쓰면 글 사이에 이미지가 들어갑니다. 위아래에 빈 줄을 두세요.

```md
첫 번째 문단입니다.

![실험 결과 그래프](assets/images/my-project/result.png)

두 번째 문단입니다.

assets/images/my-project/diagram.png
```

- `![설명](경로)`: 이미지 아래에 `설명`이 캡션으로 표시되고, 화면 낭독기용 대체 텍스트로도 쓰입니다.
- 경로만 쓰면 캡션 없이 이미지만 표시됩니다.
- 줄 끝에 `{width=60%}`나 `{width=400px}`를 붙이면 그 크기로 가운데 정렬됩니다. 예: `![설명](경로){width=60%}`. 없으면 본문 폭에 꽉 차게 표시됩니다.
- 문장 중간에 `![설명](경로)`를 넣으면 글자 크기의 작은 아이콘으로 표시됩니다.
- 이미지는 화면에 가까워질 때 불러오고, 다 불러오면 페이드 인됩니다. 큰 PNG는 WebP로 줄이면 더 빨리 뜹니다.

코드는 백틱 3개로 감싸고 첫 줄에 언어 이름을 붙입니다.

````md
```python
print("Hello")
```
````

수식은 문장 안에서 `$x^2$`, 독립된 문단에서는 아래 형식을 사용합니다.

```md
$$
y = ax + b
$$
```

영상은 `## Media` 아래에 기존 프로젝트처럼 YouTube의 **공유 → 퍼가기**에서 얻은 `<iframe ...></iframe>` 코드를 넣습니다. 직접 만든 3D 애니메이션도 같은 방식으로 넣습니다. 예를 들어 CSI 프로젝트는 `## Show`에 이미지 대신 `<iframe class="project-md-demo" src="assets/demos/csi-lab.html" title="..."></iframe>`을 넣어, 상단 갤러리 자리에 애니메이션이 나옵니다. `## Show`에 `<iframe>`이 있으면 이미지 슬라이더 대신 그 iframe을 표시하며, 본문 섹션에 넣으면 그 위치에 표시됩니다. `class="project-md-demo"`를 붙이면 로딩 중 배경이 밝게 보이고 휴대폰에서는 4:3 비율로 커집니다. 애니메이션 내용(방 크기, 장치 위치, 사람의 이동 순서)은 `assets/demos/csi-lab.html`의 `ROOM`, `DEVICE_SPOTS`, `STEPS`에서 바꿉니다. three.js는 jsDelivr CDN에서 불러옵니다.

성능 비교 차트(탭으로 전환되는 막대그래프)는 ` ```perf ` 코드 블록으로 씁니다. CSI 프로젝트의 `## 범용에 적합한 성능` 아래 블록을 복사해 고치면 됩니다.

- `tab:` 탭 하나를 시작합니다. 아래 줄들은 다음 `tab:`이 나올 때까지 이 탭에 속합니다.
- `title:`은 카드 제목, `note:`는 제목 오른쪽의 작은 설명입니다.
- `bar: 이름 | 값 | 스타일`은 막대 하나입니다. 스타일은 `best`(검정), `average`(파랑), `target`(목표치, 끝에 점선), 생략(회색) 중 하나입니다. 값은 기본적으로 % (100 기준)이며, 탭 안에 `unit:`과 `max:`를 쓰면 바꿀 수 있습니다.
- `image: 경로 | 대체 텍스트`는 그래프 이미지를 카드 안에 넣습니다.
- `summary:`는 카드 아래 설명(위에 구분선)이고, `caption:`은 구분선 없는 설명입니다. 둘 다 `**굵게**`를 쓸 수 있습니다.
- `compare: 처리 전 이미지 | 처리 후 이미지 | 처리 전 이름 | 처리 후 이름`은 밀어서 비교하는 슬라이더입니다. 처음에는 처리 전 이미지가 보이고, 손잡이를 오른쪽으로 밀면 처리 후 이미지로 바뀝니다. 두 이미지는 크기가 같아야 겹쳐 보입니다.
- `step: 제목 | 설명 | 설명`은 왼쪽에서 오른쪽으로 이어지는 단계 상자 하나입니다. 단계마다 한 줄씩 씁니다.

옆으로 넘기는 큰 카드 줄(동영상·사진·3D 모델)은 ` ```carousel `로 씁니다. CSI 프로젝트의 `## 개요` 아래 블록이 예시입니다. 카드마다 `item: 제목`을 쓰고, 그 아래에 `video: 영상.mp4 | 첫 화면.jpg`, `image: 사진 | 대체 텍스트`, `demo: assets/demos/페이지.html | 제목` 중 하나와 `text: 설명`을 씁니다. 카드가 그림 가장자리를 잘라 낼 때 남길 쪽은 `focus: left center`처럼 정합니다. 영상은 소리 없이 반복 재생되며 카드가 화면에 보일 때만 재생됩니다. 영상은 H.264 mp4로 줄여 넣습니다(예: `ffmpeg -i 원본.mov -t 5 -an -vf "fps=30,scale=1280:-2" -c:v libx264 -pix_fmt yuv420p -crf 26 -movflags +faststart 결과.mp4`는 앞 5초만 잘라 냅니다). ESP32-S3 3D 모델은 `assets/demos/esp32-s3.html`입니다.

카드에 `size: narrow`를 쓰면 그림 높이는 같고 폭이 절반쯤인 카드가 됩니다.

큰 숫자 줄은 ` ```stats `로 씁니다. 숫자마다 `stat: 위 작은 글 | 숫자 | 아래 작은 글` 한 줄입니다. 제목을 `## 배경 | 큰 제목 첫 줄,\n둘째 줄`처럼 쓰면 작은 머리말 아래에 큰 제목이 나옵니다(`**강조**`는 주황색). GoGet 프로젝트의 `## 배경`이 두 가지 모두의 예시이고, 그 카드 그림의 글자는 `tools/make-goget-figures.py`에서 고친 뒤 다시 실행합니다.

설문 결과(그래프 카드·발견 카드·응답자 인용)는 ` ```survey `로 씁니다. `chart: 제목 | 설명 | bar`(가로) 또는 `column`(세로)으로 그래프를 시작하고, `axis:`에 눈금 숫자, `bar: 이름 | 값`에 막대를 적습니다. 막대 옆에 값은 표시되지 않고 눈금으로만 읽습니다. `finding:` 아래의 `title:`·`text:`·`figure: 숫자 | 이름`은 가로로 긴 카드, `quote:`는 인용 카드가 됩니다. GoGet 프로젝트의 `## 리서치`가 예시입니다.

직접 눌러 보는 GoGet 데모는 ` ```demo ` 블록 안에 `name: goget`을 써서 넣습니다. 예시 자료·추천 질문·답변은 `goget-demo.js`의 `files`와 `samples`에서, 모양은 `goget-demo.css`에서 고칩니다. 서버나 실제 AI 없이 정해 둔 단어로 자료를 찾습니다.

나란한 글 카드는 ` ```cards `로 씁니다. `card: 작은 머리말 | 제목`으로 카드를 시작하고(머리말이 없으면 `card: | 제목`), 그 아래에 `text: 설명`, `fact: 이름 | 값`, `link: 제목 | 주소 | 출처`를 적습니다. 이 카드 안의 `$`는 수식이 아니라 금액으로 표시됩니다. GoGet 프로젝트의 `## 기여`가 예시입니다.

페이지 끝의 어두운 링크 상자(논문·특허·데모·코드)는 ` ```links `로 씁니다. `year:`는 위쪽 알약(예: 링크), `group:`은 작은 회색 제목이고, 그 아래 `item: 제목 | 주소 | 작은 설명`을 씁니다. 주소가 없으면(예: 공개 전 특허) 가운데를 비워 `item: 제목 | | 설명`처럼 씁니다. CSI 프로젝트의 마지막 블록이 예시입니다.

회색 인용 카드(왼쪽에 검은 세로줄)는 ` ```quote `로 씁니다. `text:`에 인용문(따옴표는 자동으로 붙습니다)을, `by:`에 아래 작은 글을 씁니다. CSI 프로젝트의 모델 설계 섹션 끝이 예시입니다. `> 문장`으로 쓰는 노란 강조 상자와는 다른 블록입니다.

큰 그림 아래에 알약 모양 버튼을 두고 눌러서 그림을 바꾸는 블록은 ` ```showcase `로 씁니다. CSI 프로젝트의 `## 다중 수신기의 지연 속도를 하나로 정렬하다.` 아래 블록이 예시입니다. 항목마다 `tab:`(버튼 글자), `image: 경로 | 대체 텍스트`, `caption:`(그림 아래 작은 글), `text:`(버튼 아래 설명, `**굵게**` 가능)를 씁니다. 이 섹션의 두 그림(`csi25-time-sync-arch.svg`, `csi25-timelocked.svg`)은 `python3 tools/make-csi-figures.py`로 다시 만들 수 있으며, 글자나 색은 그 파일에서 바꿉니다. 이 사이트는 영상용 iframe을 그대로 표시하므로 직접 확인한 퍼가기 코드를 사용하세요. 수식과 코드 색상은 외부 KaTeX·highlight.js를 사용합니다. 이 파일을 불러오지 못해도 본문과 원본 코드는 유지됩니다.

중첩 목록·각주 등 Markdown의 모든 기능을 지원하지는 않습니다. 복잡한 문법은 먼저 미리보기에서 확인하세요.

## 9. 언어와 화면 크기

- KR·EN은 화면 너비가 **540px보다 클 때** 표시됩니다.
- 언어 선택은 해당 브라우저에 저장됩니다.
- 임시로 한 언어만 확인하려면 주소 뒤에 `?lang=ko` / `?lang=en`을 붙입니다.
- 상세 페이지는 이미 `?slug=...`가 있으므로 `&lang=en`처럼 연결합니다.
- 영어 프로젝트가 누락되면 불러오기 오류가 표시됩니다. 한국어·영어 파일을 함께 작성하세요.

휴대폰에서는 카드 1열, 그 외에는 2열입니다. 상세 페이지 눈금 목차도 540px 이하에서는 숨겨집니다. 경계 너비를 바꾸려면 `home.css`, `site-header.css`, `works.css`, `project-page.css`의 `540px` / `541px` 조건을 함께 확인하세요. 목차 위치·눈금 길이는 `project-page.css`의 `.project-toc` 규칙에서 변경할 수 있습니다.

전체 색상은 `styles.css`의 변수로 조정합니다.

```css
--accent: #232323;
--accent-hover: #fef991;
--accent-soft: rgb(254 249 145 / 32%);
```

`--accent`는 기본 진회색, `--accent-hover`는 강조 버튼 호버 색, `--accent-soft`는 연한 노란 배경입니다. 홈의 View Work·CV 버튼과 Works의 Year·Projects 필터는 헤더 버튼과 같은 유리 디자인(`site-header.css`의 `.liquid-glass`)을 사용합니다. 마우스를 올리면 그림자가 짙어집니다. 글꼴은 별도 파일을 배포하지 않고 Apple 기기의 시스템 글꼴인 SF Pro(작은 글자는 SF Pro Text, 큰 글자는 SF Pro Display)를 우선 사용하며, 한글은 Apple SD Gothic Neo, 그 외 환경에서는 Noto Sans KR·Helvetica Neue·Arial 순으로 표시됩니다.

## 10. 수정 후 검사

Node.js가 설치되어 있다면 저장소 폴더에서 다음을 실행합니다. 별도 패키지 설치는 필요하지 않습니다.

```sh
node --test tests/site.test.cjs
```

프로젝트 이름 중복, 잘못된 분류, 한국어·영어 본문 누락, 로컬 이미지·CV·스크립트 파일 누락, 주요 Markdown 변환을 검사합니다. 외부 웹사이트 링크가 살아 있는지까지 검사하는 것은 아닙니다.

브라우저에서도 아래 동작을 확인하세요.

- 홈 내용과 수상·자격증 탭
- 공통 메뉴 열기·닫기, Home·Works·CV 이동
- KR·EN 전환 후 제목과 프로젝트 본문
- Year / Projects 필터
- 프로젝트 카드 클릭, 갤러리 점 버튼, 오른쪽 목차
- 휴대폰 너비에서 가로 넘침과 1열 카드

로컬 수정은 공개 사이트에 자동으로 올라가지 않습니다. 확인을 마친 뒤 평소 사용하는 Git 저장·업로드 절차로 반영하세요.

## 11. 동작 코드를 수정할 때의 구조

| 파일                   | 역할                               |
| -------------------- | -------------------------------- |
| `site-config.js`     | 수정 가능한 공통 메뉴·CV·분류 설정            |
| `language.js`        | 언어 선택, HTML의 `data-en`, 공통 문구 번역 |
| `shared.js`          | 공통 헤더 생성과 메뉴 접근성 처리              |
| `markdown.js`        | 본문을 HTML로 변환, 이미지 경로 처리          |
| `project-data.js`    | JSON과 번역 Markdown을 읽어 프로젝트 정보 구성 |
| `cv-page.js`         | CV PDF를 카드로 표시, 쪽수, 공유            |
| `script.js`          | 홈 자기소개 로딩, 수상·자격증 탭 전환, 사진 AR   |
| `projects-page.js`   | 카드 목록 생성과 필터                     |
| `project-detail.js`  | 상세 페이지 제목·링크·본문 조립               |
| `project-gallery.js` | 이미지 전환, 방향키, 스와이프                |
| `project-toc.js`     | 제목에서 목차 생성, 현재 구간 추적             |
| `project-code.js`    | 코드 색상, 복사, 수식 표시                 |

HTML 하단의 스크립트 순서는 의존 관계에 맞춰져 있습니다. 이름 변경이나 파일 이동을 할 때는 HTML의 `<script src="...">`와 `<link href="...">`도 함께 수정하세요. 내용 수정이나 프로젝트 추가에는 이 순서를 건드릴 필요가 없습니다.
