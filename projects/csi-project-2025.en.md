---
title: "Detecting Action Without Camera:\nAn On-Device Wi-Fi AI Sensing System"
author: "Content Convergence Research Center"
affiliation: Korea Electronics Technology Institute(KETI)
venue: "2025 Korea Electronics Technology Institute(KETI)"
thumbnail: assets/images/csi-project-2025/thumbs/csi25-00.webp
Links:
- Paper: https://ieeexplore.ieee.org/document/11263593
- DEMO: https://youtu.be/35QwhL_oh_Q
- Github: https://github.com/thkimKETI/csi-sensing
---

## Show
<iframe class="project-md-demo" src="assets/demos/csi-lab.html?lang=en" title="CSI test room: a 3D animation of one Wi-Fi router and four CSI receivers picking up a person's activity and position"></iframe>

## At a glance
Cameras are a hard sell in care homes and smart homes, because nobody wants to feel watched. Asking older people to wear a device all day isn't realistic either. So this project asks a simple question: can we tell what's happening in a room using only the Wi-Fi signal that's already there?

It turns out we can. As Wi-Fi travels from a router to a receiver, people in the room bend and block it in tiny, measurable ways. These changes are captured as **Channel State Information (CSI)**. I built a contact-free AI sensing module that reads CSI to work out whether anyone is in the room, how many people there are, where they are and what they're doing.

Rather than buying better hardware, I fixed the three real bottlenecks in software: noisy raw signals, four receivers that disagree about the time, and the limited compute of a small home device. In certified testing by the Telecommunications Technology Association (TTA), the system scored **96.65% on activity recognition** (against a target of 80% and a previous best of 71.70%) and 93.16% on people counting. The work led to **three international conference papers (two as first author) and one patent application** for occupancy detection.

```carousel
item: Field demo
video: assets/images/csi-project-2025/csi25-field-demo.mp4 | assets/images/csi-project-2025/csi25-field-demo-poster.jpg
focus: left center
text: A home hub in a real living space shows a person's position, activity and the number of people in the room, live, using nothing but Wi-Fi.

item: Live inference dashboard
video: assets/images/csi-project-2025/csi25-dashboard.mp4 | assets/images/csi-project-2025/csi25-dashboard-poster.jpg
text: A monitoring tool that puts each receiver's CSI heatmap, the predicted position, activity and head count, and the broker connection log all on one screen.

item: ESP32-S3 receiver
demo: assets/demos/esp32-s3.html?v=2 | 3D model of the ESP32-S3 receiver board
text: This is the small board that collects CSI. The chip under the metal shield measures the channel on every sub-carrier of every Wi-Fi packet and sends it on over MQTT.
```

## Performance that holds up
Starting from 76.93% with a single receiver, syncing several receivers and switching to a small TinyCNN model pushed every task (activity, people counting and location) well past both the 80% target and the previous best results.

```perf
tab: Activity recognition
title: Activity recognition accuracy
note: Certified test report · 4 classes
bar: 4 receivers (TinyCNN) | 97.78 | best
bar: Final average (2 and 4) | 96.65 | average
bar: 2 receivers (TinyCNN) | 95.52
bar: Project target | 80.00 | target
bar: Single receiver (2024) | 76.93
bar: Previous best | 71.70
summary: With four receivers the model reached 97.78%, and even two receivers managed 95.52%. That comfortably beats both the 80% target and the previous best of 71.70%, and it's **20.85 percentage points** better than a single receiver.

tab: People counting
title: People counting accuracy
note: Certified test report · 3 classes
bar: 4 receivers (TinyCNN) | 96.67 | best
bar: Final average (2 and 4) | 93.16 | average
bar: 2 receivers (TinyCNN) | 89.64
bar: Project target | 80.00 | target
bar: Single receiver (2024) | 72.94
summary: When several people stand close together, they block each other's signals. Placing a receiver in each corner of the room (spatial diversity) and syncing them with TimeLocked solved this, lifting accuracy by **23.73 percentage points** over a single receiver.

tab: Location (zones)
title: Zone-level location accuracy
note: 4 zones (Z0–Z3)
bar: 4 receivers (TinyCNN) | 99.62 | best
bar: 2 receivers (TinyCNN) | 99.50
bar: Single receiver (SVM) | 92.84
summary: Two receivers already reached 99.50% and four reached 99.62%. Compared with a single receiver (92.84%), the error rate fell from 7.16% to just **0.38%**.

tab: Model size (TinyCNN vs Transformer)
title: Parameters, memory and FLOPs by model
note: TinyCNN vs Enhanced CNN vs Transformer
image: assets/images/csi-project-2025/csi25-model-complexity.png | Bar charts comparing parameter count (K), memory (MB) and FLOPs (M) for TinyCNN, Enhanced CNN and Transformer with 1, 2 and 4 receivers. The Transformer uses about 2,760K parameters and about 10.5 MB of memory; TinyCNN is the smallest on all three.
mobile: assets/images/csi-project-2025/csi25-model-complexity-mobile.png?v=1
summary: A modern Transformer was simply too heavy for a small home device: too much memory, too much computation and a real risk of overfitting. Based on these numbers I chose **TinyCNN**, which is far smaller and cheaper to run yet still hit 96.65% on activity recognition while running in real time on an Android CPU.
```

## Cleaning up a messy wireless signal
The raw numbers that come out of an off-the-shelf Wi-Fi chip can't go straight into an AI model.
When you convert them to amplitude, noise spikes appear all the time. And when the connection gets shaky, sub-carriers that should be empty (the "null" sub-carriers) fill up with junk values, which breaks the shape of the model's input.

To keep the input shape consistent, I kept only the valid sub-carriers. I then wrote a zero-phase Butterworth low-pass filter that removes high-frequency noise without shifting the signal in time. This preprocessing alone **improved the signal-to-noise ratio (SNR) by more than 15 dB on average**.

The harder problem was the background. Walls and furniture reflect Wi-Fi far more strongly than a moving person does, so over time the model started learning changes in the room rather than changes in people. My fix was to record the CSI of the empty room, use singular value decomposition (SVD) to find its fixed components, and subtract them from the live signal. This made it much easier to tell an empty room from one with someone moving in it.

```perf
tab: Noise spikes · before and after filtering
compare: assets/images/csi-project-2025/csi25-noise-raw.png | assets/images/csi-project-2025/csi25-noise-butterworth.png | Raw CSI amplitude | After Butterworth LPF
caption: **Raw CSI amplitude** → **After the Butterworth low-pass filter**

tab: Static background · before and after SVD (patent logic)
compare: assets/images/csi-project-2025/csi25-svd-before.png | assets/images/csi-project-2025/csi25-svd-after.png | Before background removal | After SVD subtraction
caption: **Before background removal** (fixed reflections from walls and furniture dominate) → **After subtracting the top SVD ranks** (empty room and human movement separate clearly)

tab: Preprocessing pipeline
step: Raw CSI (I/Q) | Take the amplitude | Spikes and null values mixed in
step: Drop null indices | 114 valid sub-carriers | Consistent input shape
step: Butterworth LPF | Zero-phase filtering | SNR up by 15 dB+
step: SVD background removal | Strip wall and furniture reflections | Occupancy check
step: Clean CSI block | Empty room vs movement | 76.93% (single receiver)
```

## Getting four receivers to agree on the time
A single receiver (an ESP32-S3) has blind spots: the signal gets blocked behind furniture or around corners. To cover the whole room I went up to four receivers. The catch was that each one processes and sends packets with a slightly different delay, so their timestamps never lined up when they reached the server. Training a model on this out-of-sync data actually made it less accurate.

My solution, which I call **TimeLocked**, waits for the receiver that started last and locks every stream to that moment. Any gaps are then filled with linear interpolation. The result is a steady nine packets per 0.1 seconds, packed into synchronised two-second blocks of 180 × 114 × N values. This let all channels be collected together cleanly. I measured how much it improved location and activity recognition and **presented the work as first author at IEEE/IEIE ICCE-Asia 2025**.

```showcase
tab: Time alignment
image: assets/images/csi-project-2025/csi25-time-sync-arch.svg?v=en | Four stages of CSI time synchronisation: MQTT ingest and error-packet removal, alignment into 0.1-second bins with linear interpolation, Butterworth filtering and background removal on the 180 × 114 × N block, and on-device TinyCNN inference
mobile: assets/images/csi-project-2025/csi25-time-sync-arch-mobile.svg?v=1
caption: Inside the CSI time-synchronisation pipeline
text: Packets arrive over MQTT and broken ones are thrown out. The rest are **lined up at nine packets per 0.1 seconds, with any gaps filled by linear interpolation**. The resulting 180 × 114 × N block is filtered and classified right on the device.

tab: TimeLocked
image: assets/images/csi-project-2025/csi25-timelocked.svg?v=en | TimeLocked concept: (a) ESP 0–3 start sending at different times; (b) everything is locked to the latest start, the earlier data is dropped, and a two-second aligned block is taken out
mobile: assets/images/csi-project-2025/csi25-timelocked-mobile.svg?v=1
caption: How TimeLocked works
text: When the receivers start at different moments, **TimeLocked locks onto the latest timestamp** and drops (pops) everything before it. What's left is a multi-channel block in which every receiver lines up perfectly.
```

## A small model that runs on the device
Sending everything to a cloud server adds network delay, and it means private data from people's homes leaves the building. To avoid both, I designed an MQTT streaming pipeline that stays on the local network from start to finish. To stop any one step from becoming a bottleneck, I split data collection, preprocessing and inference into separate processes.

When choosing a model, I found that Transformer-style models were heavy and showed a big gap between training and validation accuracy, which is a classic sign of overfitting. So I designed a small TinyCNN built from Conv2D–BatchNorm–ReLU blocks and global average pooling, and converted it from PyTorch to ONNX to TFLite (FP32). I then ported the whole preprocessing and inference stack from the Python server to Android, one to one, and built an on-device home hub app that runs smoothly without lag.

```showcase
tab: TinyCNN vs Transformer
image: assets/images/csi-project-2025/csi25-tinycnn-vs-transformer.png | Learning curves with four receivers: TinyCNN converges steadily with a small gap between training and validation accuracy, while the Transformer's gap opens up from epoch 25, with training near 99% and validation near 90%
mobile: assets/images/csi-project-2025/csi25-tinycnn-vs-transformer-mobile.png?v=1
caption: Generalisation · learning curves with four receivers
text: The Transformer's training accuracy climbs towards 99%, but validation stalls at around 90%, an **overfitting gap of roughly 9 points**. TinyCNN **converges steadily with a gap of just 1–2 points**.

tab: By receiver count
image: assets/images/csi-project-2025/csi25-esp-acc-latency.png | Comparison with 1, 2 and 4 receivers: TinyCNN's accuracy rises from 92.5% to 93.8% while inference stays under 3 ms; the Transformer's accuracy drops to 91.2% and inference grows to about 35 ms
mobile: assets/images/csi-project-2025/csi25-esp-acc-latency-mobile.png?v=1
caption: Scalability · 1, 2 and 4 receivers
text: Going from one receiver to four, TinyCNN's **accuracy rose from 92.5% to 93.8% while inference stayed under 3 ms**. The Transformer, by contrast, fell to 91.2% and slowed to around 35 ms.
```

```quote
text: We didn't just reach for the biggest, newest model (a Transformer). We measured what really matters on a small edge device (computing cost in FLOPs, memory use, and how badly the model overfits when several sensors feed into it) and chose a lightweight TinyCNN instead. That one call is what let us hit 96.65% (activity) and 93.16% (people counting) in the TTA certified tests while running in real time on an Android CPU.
by: The team's engineering decision · Slimming down an edge AI model and running it on-device
```

## Independently verified results
Every core algorithm was checked by someone outside the team: through peer review at international conferences, a patent application, and certified test reports from the Telecommunications Technology Association (TTA).

| Metric (TTA certified test) | Previous best / target | Single receiver (2024) | 2 receivers (2025) | 4 receivers (2025) | Final TTA result |
| --- | ---: | ---: | ---: | ---: | ---: |
| Activity recognition accuracy (%) | 71.70 / 80.00 | 76.93 | 95.52 | **97.78** | **96.65** |
| People counting accuracy (%) | 53.85 / 80.00 | 72.94 | 89.64 | **96.67** | **93.16** |
| Indoor location accuracy (%) | — | — | 99.50 | **99.62** | — |
| CSI stations streaming live (units) | Target 4 | 1 | 2 | **4** | **4** |
| **Self-built CSI sequence dataset (total)** | **Target 5,000** | **6,075** | **—** | **—** | **92,160** |

```links
year: Links
group: Papers
item: Robust Wi-Fi Channel State Information-based Localization via Sequence Time Alignment | https://ieeexplore.ieee.org/document/11263593 | IEEE/IEIE ICCE-Asia 2025 · first author
item: A Study on Fusion Acquisition of Image and CSI Data for Posture Estimation in Indoor Environments | https://ieeexplore.ieee.org/document/10827644 | IEEE ICTC 2024 · first author
item: Human Activity Recognition in Indoor Environments Using Wi-Fi Signal | | KSII ICONI 2025 · co-author
group: Patent
item: Wi-Fi-based occupant detection device and method | | Application 10-2025-0017943 · filed 12 Feb 2025 · KETI
group: Demo
item: Field demo video | https://youtu.be/35QwhL_oh_Q | YouTube
group: Code
item: thkimKETI/csi-sensing | https://github.com/thkimKETI/csi-sensing | GitHub
```
