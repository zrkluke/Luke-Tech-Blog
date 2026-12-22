---
title: "從開源模型到 GPT-6.3 Astra，為什麼大家都在談 Looped Transformer？"
description: "從早期論文、開源模型到馬斯克公布的 Grok 4.9 與 3.6T 訓練計畫，看看循環架構為何受到關注，以及 GPT-6.3 Astra 和 Model 7 的評測透露了哪些線索。"
date: 2026-12-18T00:01:00+08:00
updated: 2026-12-22T08:00:46+08:00
authors: ["Luke Kong"]
categories: ["科技觀點", "AI"]
tags: ["LLM", "Looped Transformer", "Thinking Machines", "GPT-6.3 Astra"]
audience: "non-technical"
image: "/images/post/looped-transformer-trends-v3-zh.jpg"
draft: false
---

> 本文主要整理自哈利的 Podcast《科技浪》[EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) 與 [EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm)。想了解更完整的技術細節、產業觀察與模型分析，推薦直接收聽這兩集節目。

短短一個多月內，NVIDIA、Thinking Machines 和智譜陸續發表了採用 Looped Transformer 的模型。

到了 12 月，馬斯克也公開表示，Grok 4.9 和下一款 3.6 兆參數的模型都採用循環架構。

這項從大學實驗室走出來的技術，已經開始影響前沿 AI 實驗室開發下一代模型的方式。

甚至連 OpenAI 最新的 GPT-6.3 Astra，以及 Anthropic 尚未公開的 Model 7，都有人猜測採用了類似的架構。

為什麼這麼多 AI 實驗室對這項技術感興趣？

## 從研究論文到商用模型，花了多久？

Looped Transformer 的概念，最早可以追溯到 2018 年。

### 2018～2025 年，學術界開始驗證可行性

- **2018 年 7 月｜[Universal Transformers](https://arxiv.org/abs/1807.03819)**\
  提出讓同一段神經網路反覆運算的設計。

- **2023 年 1 月｜[Looped Transformers as Programmable Computers](https://arxiv.org/abs/2301.13196)**\
  研究團隊展示如何利用循環，讓 Transformer 模擬一台簡單的電腦。

- **2025 年 2 月｜[Huginn](https://arxiv.org/abs/2502.05171) 與[循環推理研究](https://arxiv.org/abs/2502.17416)**\
  開始驗證讓模型多算幾輪，能不能提高數學推理能力。

### 2025～2026 年，AI 實驗室陸續推出模型

- **2025 年 10 月 29 日｜[字節跳動 Ouro](https://arxiv.org/abs/2510.25741)**\
  發表論文，並開源一系列採用循環架構的語言模型。

- **2026 年 10 月 16 日｜[NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)**\
  開放模型權重，使用者可以自行調整循環次數。

- **2026 年 11 月 20 日｜[Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/)**\
  推出固定循環 3 次的模型，另外提供可以調整循環次數的研究版本。

- **2026 年 11 月 23 日｜[智譜 GLM-5.4](https://z.ai/blog/glm-5.4)**\
  將循環架構用在自家的旗艦模型上，發表時尚未開放模型權重。

### 2026 年 12 月，馬斯克公布兩款 Grok 的開發進度

12 月 18 日，馬斯克在 [X 上公布 Grok 的開發時程](https://x.com/elonmusk/status/2133743338071212488)。以下節錄自[貼文備份](https://nitter.cf/elonmusk/status/2133743338071212488)。

> Grok 1.8T, which is looped […] releases in about 3 or 4 weeks as Grok 4.9.
>
> Grok 3.6T (looped) starts training on Christmas Eve.

馬斯克預計 Grok 4.9 在完成預訓練後進入強化學習，約在 2027 年 1 月上旬到中旬發布。至於規模再大一倍的 Grok 3.6T，他只公布了預計開始訓練的日期。

### 哪些實驗室已公開說明採用循環架構？

| AI 實驗室         | 模型           |      參數量 | 公開進度                  |
| ----------------- | -------------- | ----------: | ------------------------- |
| NVIDIA            | Dory           |       40 億 | 已開放模型權重            |
| Thinking Machines | Inkling 2 Mini |      264 億 | 已發布                    |
| 智譜              | GLM-5.4        | 約 7,500 億 | 已發布                    |
| xAI               | Grok 4.9       |      1.8 兆 | 12 月 18 日公布時仍在訓練 |
| xAI               | Grok 3.6T      |      3.6 兆 | 預計 12 月 24 日開始訓練  |

從 NVIDIA 的 Dory 到 xAI 計畫訓練的 Grok 3.6T，參數量相差 900 倍。為什麼小到 40 億、大到 3.6 兆參數的模型，都選擇讓同一段神經網路重複運算？

## Looped Transformer 跟傳統 Transformer 差在哪裡？

假設有一個由 8 層神經網路組成的 AI 模型。

- **傳統 Transformer**\
  資料從第 1 層一路傳到第 8 層，每一層運算一次。

- **Looped Transformer**\
  讓中間 4 層神經網路重複運算 3 次，每次都接著上一輪的結果繼續算。

這樣一來，原本只有 8 層的模型，就能完成相當於 16 層的運算。

這麼做有什麼好處？

- **模型不用變大。** 重複使用原有的神經網路，就能增加運算深度。
- **有機會解開更難的題目。** 尤其是需要多步推理的數學和程式問題。
- **部分模型可以調整循環次數。** 使用者能依照需求，在回答速度和解題能力之間做取捨。

當然，也有代價。

- **回答可能變慢。** 每多跑一輪，都需要額外的時間和算力。
- **效果可能逐漸遞減。** 多算幾輪，不保證能多答對幾題。

如果你好奇同一段神經網路重複運算，為什麼每次會得到不同的結果，可以參考另一篇技術文章[〈Looped Transformer 的運作原理：8 層模型怎麼做 16 層的運算？〉](/posts/looped-transformer)。

## 為什麼有人猜 GPT-6.3 Astra 也用了 Looped Transformer？

早在第一代 Astra 發表前，《The Information》就曾報導 OpenAI 可能採用循環架構，相關內容可以參考[〈Does Astra Think in Loops?〉的轉述](https://bretkerr.substack.com/p/does-astra-think-in-loops)。

到了 GPT-6.3 Astra 發表後，《科技浪》EP165 提到了兩組值得關注的評測結果。

### 第一組，模型能力提高，使用成本卻很低

Artificial Analysis 有一項綜合評估 AI 模型能力的指標，稱為 Artificial Analysis Intelligence Index，簡稱 AAII。

Astra 這幾代的成績如下。

| 模型                                                                                                                                                       | AAII 分數 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------: |
| GPT-6 Astra                                                                                                                                                |        57 |
| [GPT-6.2 Astra](https://artificialanalysis.ai/articles/openai-has-the-2-model-in-the-intelligence-index-with-the-release-of-gpt-6-2-astra-and-gpt-6-2-sol) |        62 |
| [GPT-6.3 Astra](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence)                                                          |        64 |
| Claude Fable 5.2                                                                                                                                           |        65 |

從第一代到 6.3，Astra 一共進步了 7 分。

更有意思的是，**GPT-6.3 Astra 只比 Claude Fable 5.2 低 1 分，平均完成一項評測任務的費用卻只有對方的四分之一。**

### 第二組，不准寫解題過程，數學成績仍然大幅進步

平常我們用 AI 解數學題，經常會看到模型一步一步列出算式，最後才給出答案。

如果不允許模型寫出解題過程呢？

[英國 AI 安全研究所](https://arxiv.org/html/2612.03862v1)讓不同模型回答同一批競賽數學題，要求它們直接給出答案。

| 模型          | 答對率 |
| ------------- | -----: |
| GPT-5.6 Sol   |  36.3% |
| GPT-6 Astra   |  69.8% |
| GPT-6.2 Astra |  79.2% |

從 GPT-5.6 Sol 到 GPT-6.2 Astra，答對率提高了將近 43 個百分點。這份研究尚未包含 GPT-6.3 Astra。

這跟 Looped Transformer 有什麼關係？

即使模型只能輸出最後的答案，它仍然可以在內部反覆運算，算完幾輪之後再作答。

這正是 Looped Transformer 能做到的事。

### OpenAI 有沒有可能只調整了循環次數？

哈利在 EP165 提出一個推測，我也很認同。

- **GPT-6.2 Astra** 可能增加了循環次數，讓模型在回答前有更多機會推理。
- **GPT-6.3 Astra** 可能又經過額外訓練，進一步提高操作工具和修改程式的能力。

如果這個推測成立，OpenAI 就有機會沿用原本的模型，透過調整循環次數和後續訓練，快速推出能力更強的新版本。

## Anthropic 的下一代模型也在走同一條路嗎？

Anthropic 在 12 月 10 日公布的[內部評測報告（第 20 頁）](https://assets.claude.com/3199356bf2d4d9dcf89f3d15d1eea9c3e40e2d40.pdf#page=20)中，也做了類似的實驗。

研究團隊要求模型直接回答算術、謎題和程式推理問題，同樣不允許寫出解題過程。

以 Claude Opus 4.6 為基準，**內部模型 Model 7 的分數增幅，約為 Mythos 5.2 的 3 倍。**

Model 7 會不會也採用了 Looped Transformer？

目前 OpenAI 和 Anthropic 都還沒有證實。單靠評測成績，也很難判斷這些進步來自模型架構的改變，還是訓練方法的改良。

## 結語

從第一篇相關論文發表到今天，Looped Transformer 已經發展了 8 年。

從 NVIDIA 開放 Dory 的模型權重，到 Thinking Machines 和智譜推出新模型，再到馬斯克公布兩款 Grok 的計畫，前後只隔了兩個月。

AI 新技術能在短短幾個月內快速落地、商業化，這樣的速度在很多領域都很少見。

我很期待接下來這幾家 AI 實驗室的競爭，會帶來哪些新的發展。

## 參考資料

**主要資料來源**

- [《科技浪》EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) — Looped Transformer 的運作原理、優劣勢與模型實例
- [《科技浪》EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) — GPT-6.3 Astra 的評測表現與循環架構推測

**Grok 開發進度**

- 馬斯克，2026 年 12 月 18 日發布的 [X 原文](https://x.com/elonmusk/status/2133743338071212488)（[貼文備份](https://nitter.cf/elonmusk/status/2133743338071212488)）

**延伸閱讀**

- [Universal Transformers](https://arxiv.org/abs/1807.03819)
- [字節跳動 Ouro](https://arxiv.org/abs/2510.25741)
- [NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)
- [Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/)
- [智譜 GLM-5.4](https://z.ai/blog/glm-5.4)
- [Artificial Analysis 的 GPT-6.3 Astra 評測](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence)
- [英國 AI 安全研究所的數學測試](https://arxiv.org/html/2612.03862v1)
- [Anthropic 內部評測](https://assets.claude.com/3199356bf2d4d9dcf89f3d15d1eea9c3e40e2d40.pdf#page=20)
