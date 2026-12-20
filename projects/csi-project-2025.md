---
title: "카메라 없이 행동을 감지하다. 온디바이스 Wi-Fi AI 센싱 시스템 "
author: "Content Convergence Research Center"
affiliation: Korea Electronics Technology Institute(KETI)
venue: "2025 Korea Electronics Technology Institute(KETI)"
thumbnail: assets/images/csi-project-2025/thumbs/csi25-00.webp
Links:
- Paper: https://ieeexplore.ieee.org/document/11263593
- DEMO: https://youtu.be/35QwhL_oh_Q
- Github : https://github.com/thkimKETI/csi-sensing
---

## Show
<iframe class="project-md-demo" src="assets/demos/csi-lab.html" title="CSI 실험 환경: Wi-Fi 공유기 1대와 CSI 측정 장치 4대가 있는 방에서 사람의 행동과 위치를 인식하는 3D 애니메이션"></iframe>

## 개요
실내 돌봄과 스마트홈 환경에서는 사생활 침해 문제 때문에 카메라를 설치하기 어렵고, 고령자가 웨어러블 기기를 상시 착용하기도 현실적으로 쉽지 않습니다. 본 연구는 이미 실내에 깔려 있는 Wi-Fi 전파의 미세한 채널 상태 정보(CSI)만으로 사람의 움직임과 재실 여부, 인원수, 위치를 읽어내는 비접촉 AI 센싱 모듈을 구축했습니다.

하드웨어 수신기를 바꾸는 대신 소프트웨어 알고리즘과 시스템 아키텍처로 현장의 세 가지 병목(원시 신호 노이즈, 4대 수신기 비동기화, 엣지 디바이스 연산 한계)을 차례로 풀었습니다. 그 결과 TTA 공인시험에서 **활동 감지 평균 96.65%**(목표 80%, 기존 세계 최고 수준 71.70%), 인원수 인지 평균 93.16%를 공식 인증받았고, 핵심 로직은 **국제학술대회 논문 3편(제1저자 2편·공저자 1편)과 재실 확인 특허 1건 출원**으로 이어졌습니다.

```carousel
item: 현장 시연
video: assets/images/csi-project-2025/csi25-field-demo.mp4 | assets/images/csi-project-2025/csi25-field-demo-poster.jpg
focus: left center
text: 실제 생활 공간에 둔 홈 허브가 카메라 없이 Wi-Fi 신호만으로 사람의 위치, 행동, 인원수를 읽어 실시간으로 화면에 띄웁니다.

item: 실시간 추론 대시보드
video: assets/images/csi-project-2025/csi25-dashboard.mp4 | assets/images/csi-project-2025/csi25-dashboard-poster.jpg
text: 수신기별 CSI 진폭 히트맵과 위치·행동·인원수 추론 결과, 브로커 연결 로그를 한 화면에서 확인하는 모니터링 프로그램입니다.

item: ESP32-S3 수신기
demo: assets/demos/esp32-s3.html?v=2 | ESP32-S3 수신기 3D 모델
text: CSI를 수집하는 ESP32-S3 보드입니다. 금속 실드 아래의 칩이 Wi-Fi 패킷마다 서브캐리어별 채널 상태 정보를 뽑아 MQTT로 보냅니다.
```

## 범용에 적합한 성능
단일 수신기 기준 76.94%에서 출발해 다중 수신기 시간 동기화와 경량 TinyCNN 설계를 거치며 활동 감지, 인원수 인지, 위치 인식 전 항목에서 목표치 80%와 기존 한계 기준치를 큰 폭으로 넘어섰습니다.

```perf
tab: 활동 감지 정확도
title: 활동 감지 정확도 비교 (Activity Recognition Accuracy)
note: 공인시험 성적서 · 4클래스 기준
bar: 4대 연동 (TinyCNN) | 97.78 | best
bar: 최종 평균 (2·4대) | 96.65 | average
bar: 2대 연동 (TinyCNN) | 95.52
bar: 과제 최종 목표치 | 80.00 | target
bar: 초기 단일 1대 (2024) | 76.93
bar: 기존 세계 최고 수준 | 71.70
summary: 4대 연동 시 97.78%, 2대만으로도 95.52%를 기록해 과제 목표치(80%)와 기존 세계 최고 수준(71.70%)을 크게 넘어섰고, 단일 수신기 대비 활동 감지 정확도를 **+20.85%p** 끌어올렸습니다.

tab: 인원수 인지
title: 인원수 인지 정확도 비교 (People Counting Accuracy)
note: 공인시험 성적서 · 3클래스 기준
bar: 4대 연동 (TinyCNN) | 96.67 | best
bar: 최종 평균 (2·4대) | 93.16 | average
bar: 2대 연동 (TinyCNN) | 89.64
bar: 과제 최종 목표치 | 80.00 | target
bar: 초기 단일 1대 (2024) | 72.94
summary: 다중 인원이 실내에 겹쳐 있을 때 발생하는 신호 차폐 문제를 4모서리 공간 다양성(Spatial Diversity)과 TimeLocked 동기화로 해결해, 단일 수신기 대비 인원수 인지 정확도를 **+23.73%p** 끌어올렸습니다.

tab: 위치 인식 (Zone)
title: 구역 단위 위치 인식 정확도 비교 (Zone Localization Accuracy)
note: 4개 구역(Z0–Z3) 기준
bar: 4대 연동 (TinyCNN) | 99.62 | best
bar: 2대 연동 (TinyCNN) | 99.50
bar: 단일 1대 (SVM) | 92.84
summary: 2대 연동만으로 99.50%, 4대 연동 시 99.62%를 기록해 단일 수신기(92.84%) 대비 위치 인식 오차를 7.16%에서 **0.38%**로 줄였습니다.

tab: 모델 복잡도 (TinyCNN vs Transformer)
title: 모델별 파라미터 수 · 메모리 점유율 · FLOPs 정량 비교
note: TinyCNN vs Enhanced CNN vs Transformer
image: assets/images/csi-project-2025/csi25-model-complexity.png | 수신기 1·2·4대에서 TinyCNN, Enhanced CNN, Transformer의 파라미터 수(K), 메모리 크기(MB), FLOPs(M) 비교 막대그래프. Transformer는 약 2,760K 파라미터와 약 10.5MB 메모리를 쓰고, TinyCNN은 세 항목 모두 가장 작습니다.
mobile: assets/images/csi-project-2025/csi25-model-complexity-mobile.png?v=1
summary: 최신 Transformer 아키텍처는 엣지 단말에서 메모리 점유율과 연산량이 과도하고 과적합 위험이 높았습니다. 정량 비교를 근거로 **TinyCNN**을 선택해 모델 크기와 FLOPs를 대폭 줄이면서도 안드로이드 CPU 실시간 추론과 활동 감지 정확도 96.65%를 동시에 확보했습니다.
``` 

## 무선 신호의 왜곡을 잡을 수 있는 파이프라인을 구축하다.
상용 Wi-Fi 칩셋에서 들어오는 원시 복소수 데이터는 그대로 AI 모델에 넣을 수 없습니다.
진폭(Amplitude)로 변환할 때 노이즈가 수시로 튀고, 통신 상태가 불안정하면 규격상 비어 있어야 할 Null Subcarrier 영역에 비정상 값이 섞여 입력 차원이 깨지게 됩니다.

차원 정합성을 확보하기 위해 유효한 부반송파만 남기고 Zero-phase Butterworth 저역 통과 필터를 직접 구현하여 시간 왜곡 없이 고주파 잡음만 걸러냈습니다. 이 전처리 파이프라인만으로 **원시 신호의 신호 대 잡음비(SNR)를 평균 15dB 이상 개선**했습니다.

더 까다로운 문제는 실내 벽과 가구가 반사하는 정적 배경 신호였습니다. 사람 움직임보다 배경 반사가 훨씬 강해 시간이 지날수록 모델이 배경 변화를 학습했습니다. 빈 공간 CSI 행렬에 특이값 분해(SVD)를 적용해 실시간 수신 신호에서 고정된 성분을 차감해 공실과 인체 행동을 정밀하게 가르는 로직을 고안했습니다.

```perf
tab: 스파이킹 노이즈 · Butterworth 전/후
compare: assets/images/csi-project-2025/csi25-noise-raw.png | assets/images/csi-project-2025/csi25-noise-butterworth.png | 원시 CSI 진폭 | Butterworth LPF 적용 후
caption: **원시 CSI 진폭** → **Butterworth LPF 적용 후**

tab: SVD 정적 배경 제거 전/후 (특허 로직)
compare: assets/images/csi-project-2025/csi25-svd-before.png | assets/images/csi-project-2025/csi25-svd-after.png | 정적 배경 제거 전 | SVD 상위 Rank 차감 후
caption: **정적 배경 제거 전** (고정 벽·가구 반사가 지배적) → **SVD 상위 Rank 차감 후** (공실과 인체 동작 패턴이 선명하게 분리)

tab: 전처리 파이프라인 구조
step: Raw CSI (I/Q) | Amplitude 추출 | 스파이크·Null 혼재
step: Null 인덱스 제거 | 유효 114 부반송파 | 차원 정합성 확보
step: Butterworth LPF | Zero-phase 필터링 | SNR +15dB 개선
step: SVD 정적 성분 차감 | 벽·가구 고정 반사 제거 | 재실 확인
step: 정제 CSI 블록 | 공실·동작 분리 | 단일 76.93%
```

## 다중 수신기의 지연 속도를 하나로 정렬하다.
단일 수신기(ESP32-S3)는 가구 뒤편이나 벽 모서리에서 전파가 막히는 사각지대(Dead Zone)가 생깁니다. 공간 커버리지를 넓히기 위해 수신기를 4대로 늘렸지만, 기기마다 패킷 처리와 전송 지연이 달라 서버에 도달하는 타임스탬프가 제각각이었습니다. 시점이 어긋난 데이터를 그대로 묶어 학습시키면 모델 분류 정확도가 오히려 떨어졌습니다.

이를 풀기 위해 4대 수신기 중 가장 늦게 도착한 시각을 기준으로 버퍼 동기화를 대기시키는 **TimeLocked 개념**에 선형 보간법(Linear Interpolation)을 결합했습니다. 0.1초마다 패킷 9개를 균일하게 정렬해 2초 단위의 동기화된 180 × 114 × N 융합 CSI 블록을 생성하도록 내부 구조를 설계했습니다. 이 동기화 기법으로 다중 채널 동시 수집에 성공했고, 위치·행동 인식 정확도 향상에 대한 정량 기여도를 분석해 **IEEE/IEIE ICCE-Asia 2025 제1저자 논문으로 발표**했습니다.

```showcase
tab: 시간 정렬 알고리즘
image: assets/images/csi-project-2025/csi25-time-sync-arch.svg?v=en | CSI 시간 동기화 4단계: MQTT 수신·오류 패킷 제거, 0.1초 단위 시간 정렬과 선형 보간, 180×114×N 블록의 Butterworth LPF와 정적 배경 제거, TinyCNN 온디바이스 추론
mobile: assets/images/csi-project-2025/csi25-time-sync-arch-mobile.svg?v=1
caption: CSI 시간 동기화 정렬 내부 구조
text: MQTT로 받은 패킷에서 오류를 걸러낸 뒤 **0.1초마다 패킷 9개로 정렬하고 빈 칸은 선형 보간**으로 채웁니다. 이렇게 만든 180 × 114 × N 블록을 필터링해 단말에서 바로 추론합니다.

tab: TimeLocked 알고리즘
image: assets/images/csi-project-2025/csi25-timelocked.svg?v=en | TimeLocked 개념도: (a) ESP 0~3의 도착 시점이 서로 다르고, (b) 가장 늦은 시작 시각에 잠근 뒤 그 이전 구간을 버리고 2초 정렬 블록을 꺼냄
mobile: assets/images/csi-project-2025/csi25-timelocked-mobile.svg?v=1
caption: TimeLocked Process 개념도
text: 수신기마다 도착 시점이 다를 때 **가장 늦은 타임스탬프를 기준으로 동기화를 잠그고** 그 이전 구간을 Pop해, 시점이 완전히 일치한 다중 채널 블록을 꺼냅니다.
```

## 온디바이스 기반 경량화된 딥러닝 모델을 설계하다. 
클라우드 서버에 의존하는 구조는 네트워크 지연과 실내 생활 데이터 유출 우려를 안고 있습니다. 이를 없애기 위해 로컬 네트워크에서 끝까지 처리하는 MQTT 실시간 스트리밍 파이프라인을 설계하고, 데이터 병목을 막기 위해 수집·전처리·추론을 모듈 단위 독립 프로세스로 분리해 코드로 구현했습니다.

모델 설계 단계에서는 기존 Transformer 계열의 무거운 연산량과 훈련-검증 정확도 격차(과적합)를 확인한 뒤, Conv2D–BN–ReLU와 Global Average Pooling 중심의 경량 TinyCNN을 설계해 PyTorch → ONNX → TFLite(FP32)로 변환했습니다. 이어 서버 Python 환경의 전처리와 추론 모델 전체를 지연이나 구동 불안정 없이 안드로이드로 1:1 이식해 홈 허브 온디바이스 앱을 직접 개발하였습니다.

```showcase
tab: TinyCNN vs Transformer
image: assets/images/csi-project-2025/csi25-tinycnn-vs-transformer.png | 수신기 4대 학습 곡선: TinyCNN은 훈련·검증 정확도 차이가 작게 안정적으로 수렴하고, Transformer는 25 에포크부터 훈련 약 99%와 검증 약 90%로 격차가 벌어짐
mobile: assets/images/csi-project-2025/csi25-tinycnn-vs-transformer-mobile.png?v=1
caption: 일반화 성능 비교 · 수신기 4대 학습 곡선
text: Transformer는 훈련 정확도가 99%에 가까워져도 검증 정확도가 90% 근처에 머물러 **약 9%p의 과적합 격차**가 생겼습니다. TinyCNN은 **격차 1~2%p로 안정적으로 수렴**합니다.

tab: 수신기 개수별 정확도 · 지연시간
image: assets/images/csi-project-2025/csi25-esp-acc-latency.png | 수신기 1·2·4대별 비교: TinyCNN은 정확도 92.5%에서 93.8%로 오르고 추론 시간 3ms 이하를 유지하며, Transformer는 정확도 91.2%로 떨어지고 추론 시간이 약 35ms로 늘어남
mobile: assets/images/csi-project-2025/csi25-esp-acc-latency-mobile.png?v=1
caption: 확장성 검증 · 수신기 1 / 2 / 4대
text: 수신기를 1대에서 4대로 늘릴 때 TinyCNN은 **정확도가 92.5% → 93.8%로 오르면서 추론 시간 3ms 이하**를 유지했습니다. Transformer는 정확도가 91.2%로 떨어지고 추론 시간이 약 35ms까지 늘었습니다.
```

```quote
text: 최신 대형 모델(Transformer)을 맹목적으로 고집하지 않았습니다. 엣지 단말의 연산 복잡도(FLOPs), 메모리 점유율, 다중 센서 입력 시 과적합 격차를 정량 분석해 경량 TinyCNN을 선택했고, 이 판단이 TTA 공인시험 96.65%(활동)·93.16%(인원수)와 안드로이드 CPU 실시간 구동을 동시에 가능하게 했습니다.
by: 팀의 공학적 의사결정 · Edge AI 모델 경량화 및 온디바이스 배포
```

## 검증된 대외 성과 및 공인시험 총괄표

모든 핵심 알고리즘은 국제학술대회 심사, 특허 출원, 한국정보통신기술협회(TTA) 공인 시험 성적서를 통해 제3자 검증을 마쳤습니다.

| 평가 항목 (TTA 공인시험 기준) | 기존 최고 / 목표 | 단일 1대 (2024) | 연동 2대 (2025) | 연동 4대 (2025) | TTA 최종 실적 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 활동 감지 정확도 (%) | 71.70 / 80.00 | 76.93 | 95.52 | **97.78** | **96.65** |
| 인원수 인지 정확도 (%) | 53.85 / 80.00 | 72.94 | 89.64 | **96.67** | **93.16** |
| 실내 위치 인식 정확도 (%) | — | — | 99.50 | **99.62** | — |
| CSI 측정 스테이션 실시간 연동 (대) | 목표 4 | 1 | 2 | **4** | **4** |
| **자체 구축 CSI 시퀀스 데이터셋 (누적)** | **목표 5,000** | **6,075** | **—** | **—** | **92,160** |

```links
year: 링크
group: 논문
item: Robust Wi-Fi Channel State Information-based Localization via Sequence Time Alignment | https://ieeexplore.ieee.org/document/11263593 | IEEE/IEIE ICCE-Asia 2025 · 제1저자
item: A Study on Fusion Acquisition of Image and CSI Data for Posture Estimation in Indoor Environments | https://ieeexplore.ieee.org/document/10827644 | IEEE ICTC 2024 · 제1저자
item: Human Activity Recognition in Indoor Environments Using Wi-Fi Signal | | KSII ICONI 2025 · 공저자
group: 특허
item: Wi-Fi 기반 재실자 확인 장치 및 방법 | | 출원 10-2025-0017943 · 2025.02.12 · KETI
group: 데모
item: 현장 시연 영상 | https://youtu.be/35QwhL_oh_Q | YouTube
group: 코드
item: thkimKETI/csi-sensing | https://github.com/thkimKETI/csi-sensing | GitHub
```
