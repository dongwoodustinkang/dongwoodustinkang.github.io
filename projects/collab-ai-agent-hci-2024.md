---
title: "AI Agent와 함께 일하자.\n대화형 협업 도구 솔루션"
author: "Minji Kim, Dongwoo Kang, Ha-Eun Kwon"
affiliation: CIT HCI College
venue: "HCI College Conference 2024"
thumbnail: assets/images/collab-ai-agent-hci-2024/thumbs/24_02_00.webp
Links:
- 아카이브: https://www.companoid.institute/achievement-project/goget
- News: https://platum.kr/archives/247782
---

# 생산성 향상을 위한 인공지능 기반 대화형 협업 도구 솔루션 제안

## Show
scene: goget

## 배경 | 도구가 늘어날수록,\n자료를 찾는 비용도 커졌다.
지금은 Muse, Dots, Pickle 같은 AI 에이전트를 자연스럽게 쓰지만 2024년 말 협업 도구에 맥락 기반 검색과 툴 제안 구조를 결합하는 시도는 아직 낯선 발상이었습니다. GoGet은 기획자, 개발자, 디자이너 100명 리서치에서 출발해, 자료를 찾다 업무 흐름이 끊기는 문제를 **Agentic Interaction**으로 풀어낸 팀 프로젝트입니다.

SaaS 구독 시장은 5년 만에 3배 커졌고 기업은 평균 31개의 업무 도구를 씁니다(Gartner, 2024). 문제는 정보가 도구마다 흩어지면서 생겼습니다. 기존 검색은 정확한 단어를 입력해야 동작하지만, 사람은 보통 단어보다 “지난주에 하은님과 미팅한 기획안” 같은 상황과 맥락을 기억합니다.

```stats
stat: 기업당 평균 | 31개 | 이용 SaaS 수
stat: 기업당 평균 | 180만원+ | SaaS 지출 비용
stat: 최근 5년간 | 3배 | SaaS 구독률 증가
```

```carousel
item: 키워드 검색과 기억의 불일치
image: assets/images/collab-ai-agent-hci-2024/background/keyword-memory.ko.svg | ‘지난주에 하은님과 미팅한 기획안’을 떠올리지만 검색창에는 ‘기획안’만 입력되어 비슷한 파일이 여러 개 나오는 그림
text: 정확한 단어를 떠올리지 못해 중복 결과를 일일이 훑고 재검색을 반복합니다.

item: 무분별한 알림과 집중력 저하
size: narrow
image: assets/images/collab-ai-agent-hci-2024/background/notifications.ko.svg | 직무와 무관한 알림 사이에 중요한 메시지 하나가 묻혀 있는 그림
text: 직무와 무관한 알림이 쌓이면서 중요한 메시지를 놓치고 잦은 화면 전환으로 인지 피로가 늘어납니다.

item: 직군마다 다른 탐색 기준
image: assets/images/collab-ai-agent-hci-2024/background/roles.ko.svg | 하나의 검색창 아래에서 기획자는 날짜와 문서, 개발자는 기능과 요약, 디자이너는 시각 자료를 찾는 그림
text: 기획자는 날짜·문서, 개발자는 기능·요약, 디자이너는 시각 자료를 먼저 찾지만 기존 도구는 이를 구분하지 못합니다.
```

## 리서치 | 직장인들은 협업도구를\n실시간 소통보다 **공유와 기록**을 위해 씁니다.
기획자·개발자·디자이너 100명을 대상으로 설문과 사용성 테스트를 진행했습니다. 하루 업무 중 70%가 Slack 같은 메신저형 도구를 사용했지만, 정작 찾는 데 시간이 오래 걸리면 절반 이상이 업무 흐름을 잃었습니다.

```survey
chart: 협업 도구를 사용하는 주요 이유 | 메신저형 도구의 핵심 목적은 소통보다 기록·공유 | bar
axis: 0 5 10 15 20 25 30 35
bar: 업무 현황 공유 | 27
bar: 히스토리 기록·참고 | 20
bar: 팀원과 실시간 소통 | 19

chart: 검색 단계별 주요 응답 지표 | 각 문항별 최다 응답 비율 (개별 설문 문항 기준) | column
axis: 0 10 20 30 40 50 65
bar: 흐름 중단 후 재집중 지연 | 55
bar: 개인 메모장에 별도 통합 정리 | 40.8
bar: 플랫폼 내 검색 기능 사용 | 34
bar: 도구 분산으로 탐색 시간 소요 | 30

finding: 발견한 우회 행동
title: 응답자의 **40.8%**는 자료를 찾기 위해 개인 메모장에 다시 옮겨 적었습니다
text: 리커트 7점 척도에서 ‘약간 효과적이다’가 69점으로 가장 높았지만, 검색 시간을 줄이려 또 다른 정리 업무를 만드는 역설(일을 위한 일)이 생겼습니다.
figure: 40.8% | 개인 메모 정리
figure: 33.8% | 우선순위 작성

quote: 키워드 필터링을 해도 불필요한 중복 키워드가 함께 검색됩니다.
quote: 관련 키워드가 있는 모든 글이 다 나와서 원하는 걸 찾기 힘듭니다.
quote: 여러 도구에 흩어져 있어서 흐름이 끊기면 다시 집중하는 데 오래 걸립니다.
```

## 프로토타입 데모 | 생각나는 대로 **GO**\n바로 다음 작업으로 **GET**
```demo
name: goget
```

## 기여 | 직군별 문맥 연동과\nLLM 검색 구조 설계
제가 맡은 영역은 세 가지입니다. 키워드 매칭을 대체할 Semantic Search 구조 설계, 대화가 다음 작업으로 이어지는 에이전트 시나리오 정의, 그리고 Vector DB·Hybrid Search 논문을 바탕으로 한 기술 실현 가능성 검토입니다.

```showcase
tab: 전체 흐름
image: assets/images/collab-ai-agent-hci-2024/scenario/all.ko.svg | 기획자가 Notion에서 바꾼 요구사항을 GoGet AI Agent가 추출해, 디자이너의 Figma와 개발자의 Jira로 전달하는 흐름도
mobile: assets/images/collab-ai-agent-hci-2024/scenario/all-mobile.ko.svg
caption: 직군별 자료 연동 시나리오
text: GoGet은 팀 내 공유 문서를 수집해 추가 정보와 이력을 태깅하고, **각 직군의 업무 유형에 맞는 방식으로** 자료를 전달합니다.

tab: 기획자
image: assets/images/collab-ai-agent-hci-2024/scenario/planner.ko.svg | 전체 흐름도에서 기획자의 단계만 강조한 그림
mobile: assets/images/collab-ai-agent-hci-2024/scenario/planner-mobile.ko.svg
caption: 직군별 자료 연동 시나리오
text: 기획자가 Notion에서 제품 요구사항을 바꾸면, GoGet이 **변경된 문서 내용을 자동으로 추출**합니다.

tab: 디자이너
image: assets/images/collab-ai-agent-hci-2024/scenario/designer.ko.svg | 전체 흐름도에서 디자이너의 단계만 강조한 그림
mobile: assets/images/collab-ai-agent-hci-2024/scenario/designer-mobile.ko.svg
caption: 직군별 자료 연동 시나리오
text: “최근 업데이트된 요구사항 문서 파일로 찾아줘”라고 요청하면, **Figma 디자인 파일 안에서** 변경된 Notion 문서를 불러옵니다.

tab: 개발자
image: assets/images/collab-ai-agent-hci-2024/scenario/developer.ko.svg | 전체 흐름도에서 개발자의 단계만 강조한 그림
mobile: assets/images/collab-ai-agent-hci-2024/scenario/developer-mobile.ko.svg
caption: 직군별 자료 연동 시나리오
text: “문서에서 변경된 사항 요약해줘”라고 요청하면, **Jira에 업데이트되기 전에도** 주요 요건만 빠르게 확인할 수 있습니다.
```

```cards
card: CONTRIBUTION 01 | LLM 기반 Semantic Search
text: 날짜, 참여자, 파일 유형 같은 문맥 단서에서 의도를 파싱하고 임베딩 유사도로 결과를 재정렬하는 Retrieval Flow를 설계했습니다.
card: CONTRIBUTION 02 | AI Agent 시나리오 정의
text: 단순 검색창에 그치지 않고 Query → Parsing → Ranking → Next Task로 이어지는 흐름을 정의해 화면 전환을 줄였습니다.
card: CONTRIBUTION 03 | 기술 실현 가능성 검토
text: RAG와 Vector DB 아티클·논문을 검토해 B2B SaaS 환경의 권한 분리, 확장성, 알림 개인화 적용 가능성을 정리했습니다.
```

```cards
card: | B2B SaaS 시장 규모 가정 (발표 자료)
fact: 글로벌 LLM 시장 (TAM) | 2024년 $5.6B → 2030년 $35.4B
fact: 연평균 성장률 (CAGR) | 35.9%
fact: 유효시장 (SAM, TAM 약 30%) | 2024년 약 $1.1B
fact: 수익 모델 | B2B 구독 · SaaS 제휴
card: | 검토한 기술 문헌 및 참고 자료
link: Hybrid Semantic Search: Unveiling User Intent Beyond Keywords | https://arxiv.org/abs/2408.09236 | arXiv:2408.09236
link: The role of vector databases in generative AI applications | | AWS
link: Vector Search in AI and its Advantages Over Traditional Search | | LinkedIn
```

## 성장
#### 기술이 앞설수록 HCI 관점도 중요해질 것 같아요.
GoGet에서 가장 중요했던 전환점은 AI를 ‘대신 다 해주는 자동화 도구’가 아니라 ‘사용자의 작업 맥락을 이어주는 보조 에이전트’로 정의한 일이었습니다. 2024년 당시에는 아직 낯선 구조였지만, 이후 Gemini Agents·Muse·Dots·Pickle처럼 일상적인 업무 에이전트가 보편화되면서 이 문제 정의가 유효했다는 걸 확인했습니다.

#### 프로젝트 밖에서 배운 것: 미래의 소통 방식을 설계하는 UX/UI와 디렉팅
GoGet 팀 프로젝트와 별개로 HCI College 활동 전반에서 앞으로 사람과 기술이 어떻게 소통해야 하는지(HCI)를 깊이 다뤘습니다. 단순히 화면을 예쁘게 그리는 데 그치지 않고, 리서치로 문제를 구조화하고 UX/UI를 설계·디렉팅하는 방법과 실무 도구들을 직접 익혔습니다.
