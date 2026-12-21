---
title: "從開源模型到 GPT-6.3 Astra，為什麼大家都在談 Looped Transformer？"
description: "從早期論文到 Ouro、Dory 和 Inkling 2 Mini，回顧循環模型的發展，再看 GPT-6.3 Astra 和 Anthropic 的 Model 7 為何引起相同的猜測。"
date: 2026-12-18T00:01:00+08:00
authors: ["Luke Kong"]
categories: ["科技觀點", "AI"]
tags: ["LLM", "Looped Transformer", "Thinking Machines", "GPT-6.3 Astra"]
audience: "non-technical"
image: "/images/post/looped-transformer-astra.jpg"
draft: false
---

> 本文主要整理自《科技浪》[EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) 與 [EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) 的節目內容。文中另附相關論文與公開資料，供讀者延伸閱讀。

Looped Transformer 已經從大學實驗室的研究課題，成為前沿 AI 實驗室開發新模型時採用的技術。短短一個多月內，NVIDIA、Thinking Machines 和智譜就陸續公布了採用這項技術的模型。

## 從研究論文到開源模型

| 時間              | 論文與模型                                                                                    | 有什麼進展？                                      |
| ----------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| 2018-07-10        | [Universal Transformers](https://arxiv.org/abs/1807.03819)                                    | 提出讓同一段神經網路反覆處理資料的設計。          |
| 2023-01-30        | [Looped Transformers as Programmable Computers](https://arxiv.org/abs/2301.13196)             | 展示如何用循環模擬一台簡單的電腦。                |
| 2025-02-07、02-24 | [Huginn](https://arxiv.org/abs/2502.05171) 與[循環推理研究](https://arxiv.org/abs/2502.17416) | 測試多算幾輪能不能讓模型解開更難的數學題。        |
| 2025-10-29        | [字節跳動 Ouro](https://arxiv.org/abs/2510.25741)                                             | 公開論文並開源一系列循環語言模型。                |
| 2026-10-16        | [NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)             | 開放模型權重，使用者可自行調整輪數。              |
| 2026-11-20        | [Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/)          | 公開固定跑 3 輪的模型，另提供可調整輪數的研究版。 |
| 2026-11-23        | [智譜 GLM-5.4](https://z.ai/blog/glm-5.4)                                                     | 公布旗艦模型的循環設計，當時尚未開放權重。        |

從 40 億個參數的 Dory、264 億個參數的 Inkling 2 Mini，到約 7,500 億個參數的 GLM-5.4，循環已經用在規模相差近 200 倍的模型上。

## Looped Transformer 跟傳統 Transformer 差在哪裡？

- **傳統 Transformer** 每次預測下一個字詞時，資料從神經網路的第一層往後傳，每層只算一次。
- **Looped Transformer** 讓同一段神經網路反覆運算，每一輪都接著上一輪的結果繼續算。
- **優點**是模型不用變大，就有機會解開更難的題目。例如，讓 8 層模型的中間 4 層多跑兩輪，就能做完 16 層的運算。
- **代價**是每多跑一輪都得花時間和算力。模型可能回答得更慢，答對率也不一定會提高。

如果你好奇同一段神經網路重跑幾次，為什麼會得到不同的結果，可以看我寫的[〈Looped Transformer 的運作原理〉](/posts/looped-transformer)。

## 為什麼有人猜 GPT-6.3 Astra 也用了 Looped Transformer？

據[〈Does Astra Think in Loops?〉轉述](https://bretkerr.substack.com/p/does-astra-think-in-loops)，第一代 Astra 發表前，《The Information》就曾報導 Astra 可能採用循環架構。哈利在 EP165 提到兩組相關評測。

在 Artificial Analysis 的綜合能力指數（AAII）上，第一代 Astra 拿到 57 分，[6.2 升到 62 分](https://artificialanalysis.ai/articles/openai-has-the-2-model-in-the-intelligence-index-with-the-release-of-gpt-6-2-astra-and-gpt-6-2-sol)，[6.3 再升到 64 分](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence)。6.3 只比 Claude Fable 5.2 低 1 分，平均完成一項評測任務的費用卻只有對方的四分之一。

英國 AI 安全研究所讓模型做同一批競賽數學題，**要求模型直接作答，不寫解題步驟。** [答對率](https://arxiv.org/html/2612.03862v1)從 GPT-5.6 Sol 的 36.3% 跳到 GPT-6 Astra 的 69.8%，到了 6.2 更達到 79.2%。這份測試還沒有 6.3 的成績。

哈利在 EP165 推測，Astra 可能在 6.2 就增加了循環次數，讓模型在回答前多算幾輪。到了 6.3，OpenAI 可能又透過額外訓練，讓模型更善於操作工具、修改程式。我也認同這個推測。

## Anthropic 的內部模型 Model 7 呢？

Anthropic 在 [12 月 10 日公布的內部評測](https://assets.claude.com/3199356bf2d4d9dcf89f3d15d1eea9c3e40e2d40.pdf#page=20)中，也要求模型直接作答，題型涵蓋算術、謎題和程式推理。以 Claude Opus 4.6 為基準，Model 7 的分數增幅約為 Mythos 5.2 的 3 倍。

**Model 7 會不會也用了 Looped Transformer？** 兩家公司都還沒證實採用循環架構。單看分數，很難分辨進步來自架構改變，還是訓練方法的改良。

## 結語

短短幾個月內，好幾家 AI 實驗室就陸續把 Looped Transformer 用在自家產品上。這樣的商業化速度，在其他領域並不常見。我很期待這場競爭會帶來哪些新發展。

## 參考資料

**主要資料來源**

- [《科技浪》EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) — Looped Transformer 的運作原理與實例
- [《科技浪》EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) — Astra 的評測表現與循環架構推測

**延伸閱讀**

- 早期研究與開源模型：[Universal Transformers](https://arxiv.org/abs/1807.03819)、[Ouro](https://arxiv.org/abs/2510.25741)
- 模型設計：[NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)、[Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/)、[智譜 GLM-5.4](https://z.ai/blog/glm-5.4)
- 評測資料：[Artificial Analysis 的 GPT-6.3 Astra 評測](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence)、[英國 AI 安全研究所的數學測試](https://arxiv.org/html/2612.03862v1)、[Anthropic 內部評測，第 20 頁](https://assets.claude.com/3199356bf2d4d9dcf89f3d15d1eea9c3e40e2d40.pdf#page=20)
