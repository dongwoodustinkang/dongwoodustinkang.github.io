---
title: "Let's Work with AI Agents:\nA Conversational Collaboration Solution"
author: "Minji Kim, Dongwoo Kang, Ha-Eun Kwon"
affiliation: CIT HCI College
venue: "HCI College Conference 2024"
thumbnail: assets/images/collab-ai-agent-hci-2024/thumbs/24_02_00.webp
Links:
- Archive: https://www.companoid.institute/achievement-project/goget
- News: https://platum.kr/archives/247782
---

# An AI-Powered Conversational Collaboration Solution for Better Productivity

## Show
scene: goget

## Overview
GoGet is an AI agent-based conversational collaboration solution that addresses information retrieval problems identified through usability testing and user research with 100 planners, developers, and designers. It helps users find materials quickly and accurately using the context they remember, such as dates, teammates, or file types, then suggests the next task to help them stay focused.

## Abstract
We found that many office workers spend too much time searching for materials in collaboration tools such as Slack, disrupting their concentration and contributing to digital fatigue. Existing keyword-based search does not match the way people remember context. Excessive notifications and differences in how professional roles search for information create additional problems.
GoGet uses LLM-based semantic search in a workflow of conversational query → context parsing → result ranking → next-task suggestion, minimizing interruptions to the user's work.

## Background | More tools,\na higher cost of finding things.
AI agents such as Muse, Dots, and Pickle feel natural today, but in late 2024 combining context-based search with tool suggestions inside a collaboration tool was still an unfamiliar idea. GoGet is a team project that began with research on 100 planners, developers, and designers, and used **agentic interaction** to solve the way searching for materials breaks the flow of work.

The SaaS subscription market tripled in five years, and companies use 31 work tools on average (Gartner, 2024). The problem came from information being scattered across those tools. Existing search only works with the exact words, but people tend to remember situations and context, such as “the plan I discussed with Haeun last week.”

```stats
stat: Average per company | 31 | SaaS tools in use
stat: Average per company | ₩1.8M+ | spent on SaaS
stat: Over the last five years | 3× | growth in SaaS subscriptions
```

```carousel
item: Keyword search does not match memory
image: assets/images/collab-ai-agent-hci-2024/background/keyword-memory.en.svg | A person remembers the plan they discussed with Haeun last week, but typing only the word plan returns several similar files
text: Unable to recall the exact words, people scan duplicate results one by one and search again.

item: Constant notifications, less focus
size: narrow
image: assets/images/collab-ai-agent-hci-2024/background/notifications.en.svg | One important message buried among unrelated notifications
text: Notifications unrelated to the job pile up, so important messages are missed and frequent switching adds to cognitive fatigue.

item: Every role searches differently
image: assets/images/collab-ai-agent-hci-2024/background/roles.en.svg | One search box above a planner looking for dates and documents, a developer looking for features and summaries, and a designer looking for visuals
text: Planners look for dates and documents first, developers for features and summaries, and designers for visuals, but existing tools do not tell them apart.
```

## Research | People use collaboration tools\nto **share and record**, more than to chat.
We ran a survey and usability tests with 100 planners, developers, and designers. 70% used messenger-style tools such as Slack during the workday, but when finding something took too long, more than half lost their flow.

```survey
chart: Main reasons for using collaboration tools | Messenger-style tools are for records and sharing more than chat | bar
axis: 0 5 10 15 20 25 30 35
bar: Sharing work status | 27
bar: Keeping and checking history | 20
bar: Real-time chat with teammates | 19

chart: Key responses at each search stage | Most common answer to each question (separate survey items) | column
axis: 0 10 20 30 40 50 65
bar: Slow to refocus after a break in flow | 55
bar: Collect notes in a personal memo | 40.8
bar: Use the platform’s search | 34
bar: Lose time across scattered tools | 30

finding: The workaround we found
title: **40.8%** of respondents copied materials into a personal memo to find them later
text: On a 7-point Likert scale, “slightly effective” scored highest at 69 points, yet saving search time created another organizing task: work about work.
figure: 40.8% | Personal memo
figure: 33.8% | Priority lists

quote: Even with keyword filters, unnecessary duplicate keywords show up in the results.
quote: Every post containing the keyword comes up, so it is hard to find what I want.
quote: Things are scattered across tools, so once my flow breaks it takes a long time to focus again.
```

## Prototype demo | **GO** with what comes to mind,\n**GET** straight to the next task
```demo
name: goget
```

## Contribution | Connecting context across roles,\ndesigning LLM search
I was responsible for three areas: designing a semantic search structure to replace keyword matching, defining agent scenarios in which a conversation leads to the next task, and reviewing technical feasibility based on papers about vector databases and hybrid search.

```showcase
tab: Full flow
image: assets/images/collab-ai-agent-hci-2024/scenario/all.en.svg | Flow chart: GoGet AI Agent extracts requirements a planner changed in Notion and passes them to the designer in Figma and the developer in Jira
mobile: assets/images/collab-ai-agent-hci-2024/scenario/all-mobile.en.svg
caption: How documents reach each role
text: GoGet collects the team’s shared documents, tags them with details and history, and delivers them **in the way each role works**.

tab: Planner
image: assets/images/collab-ai-agent-hci-2024/scenario/planner.en.svg | The same flow chart with only the planner’s step highlighted
mobile: assets/images/collab-ai-agent-hci-2024/scenario/planner-mobile.en.svg
caption: How documents reach each role
text: When a planner changes the product requirements in Notion, GoGet **extracts what changed automatically**.

tab: Designer
image: assets/images/collab-ai-agent-hci-2024/scenario/designer.en.svg | The same flow chart with only the designer’s step highlighted
mobile: assets/images/collab-ai-agent-hci-2024/scenario/designer-mobile.en.svg
caption: How documents reach each role
text: Asked to “find the latest requirements document,” GoGet opens the updated Notion content **inside the Figma design file**.

tab: Developer
image: assets/images/collab-ai-agent-hci-2024/scenario/developer.en.svg | The same flow chart with only the developer’s step highlighted
mobile: assets/images/collab-ai-agent-hci-2024/scenario/developer-mobile.en.svg
caption: How documents reach each role
text: Asked to “summarize what changed in the document,” GoGet shows the key requirements **even before Jira is updated**.
```

```cards
card: CONTRIBUTION 01 | LLM-based semantic search
text: I designed a retrieval flow that reads intent from context clues such as dates, participants, and file types, then reranks results by embedding similarity.
card: CONTRIBUTION 02 | AI agent scenarios
text: Going beyond a search box, I defined a flow from query → parsing → ranking → next task that reduces switching between screens.
card: CONTRIBUTION 03 | Technical feasibility
text: I reviewed articles and papers on RAG and vector databases to assess permission separation, scalability, and personalized notifications in B2B SaaS.
```

```cards
card: | B2B SaaS market assumptions (from our presentation)
fact: Global LLM market (TAM) | $5.6B in 2024 → $35.4B in 2030
fact: Annual growth rate (CAGR) | 35.9%
fact: Serviceable market (SAM, about 30% of TAM) | About $1.1B in 2024
fact: Revenue model | B2B subscription · SaaS partnerships
card: | Technical references reviewed
link: Hybrid Semantic Search: Unveiling User Intent Beyond Keywords | https://arxiv.org/abs/2408.09236 | arXiv:2408.09236
link: The role of vector databases in generative AI applications | | AWS
link: Vector Search in AI and its Advantages Over Traditional Search | | LinkedIn
```

## Solution Design
The solution supports more efficient collaboration by delivering materials in ways that suit each professional role and task.

- Search for materials using remembered context—dates, teammates, and file types—without complex filtering.
- Automatically suggest relevant files based on work patterns so users can select one and continue working.
- Offer a path to the next task to help users remain focused.

## Growth
#### The further technology advances, the more the HCI perspective matters.
The most important turning point in GoGet was defining AI not as an automation tool that does everything for you, but as an assistant that carries the user’s working context forward. The idea was still unfamiliar in 2024, but as everyday work agents such as Gemini Agents, Muse, Dots, and Pickle became common, it confirmed that we had defined the right problem.

#### Beyond the project: UX/UI and directing for how we will communicate
Apart from the GoGet team project, my time at HCI College was a deep look at how people and technology should communicate. Rather than only making screens look good, I learned how to structure problems through research, design and direct UX/UI, and use the tools of the field.
