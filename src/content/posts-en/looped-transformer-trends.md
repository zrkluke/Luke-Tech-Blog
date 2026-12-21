---
title: "From Open Models to GPT-6.3 Astra: Why Is Everyone Talking About Looped Transformers?"
description: "Follow the research behind Ouro, Dory and Inkling 2 Mini, and see why GPT-6.3 Astra and Anthropic’s Model 7 have prompted speculation about looping."
date: 2026-12-18T00:01:00+08:00
authors: ["Luke Kong"]
categories: ["Tech Perspectives", "AI"]
tags: ["LLM", "Looped Transformer", "Thinking Machines", "GPT-6.3 Astra"]
audience: "non-technical"
image: "/images/post/looped-transformer-astra.jpg"
draft: false
---

> This article draws primarily on [EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) and [EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) of the Tech.wav podcast (in Mandarin). I’ve included links to the papers and public reports for further reading.

Looped Transformers have made their way from university research into models built by frontier AI labs. In just over a month, NVIDIA, Thinking Machines and Zhipu each announced a model that uses this architecture.

## From research papers to open models

| Date                 | Paper or model                                                                                                  | What changed?                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 2018-07-10           | [Universal Transformers](https://arxiv.org/abs/1807.03819)                                                      | Proposed passing data through the same part of a neural network repeatedly.                     |
| 2023-01-30           | [Looped Transformers as Programmable Computers](https://arxiv.org/abs/2301.13196)                               | Showed how loops could simulate a simple computer.                                              |
| 2025-02-07 and 02-24 | [Huginn](https://arxiv.org/abs/2502.05171) and [research on looped reasoning](https://arxiv.org/abs/2502.17416) | Tested whether extra passes could help models solve harder math problems.                       |
| 2025-10-29           | [ByteDance’s Ouro](https://arxiv.org/abs/2510.25741)                                                            | Released a paper and a family of open looped language models.                                   |
| 2026-10-16           | [NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)                               | Released model weights and let users choose the number of passes.                               |
| 2026-11-20           | [Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/)                            | Released a model with three fixed passes and a research variant with an adjustable pass count.  |
| 2026-11-23           | [Zhipu GLM-5.4](https://z.ai/blog/glm-5.4)                                                                      | Described the looping design of its flagship model. The weights were still private at the time. |

Dory has 4 billion parameters, Inkling 2 Mini has 26.4 billion and GLM-5.4 has about 750 billion. The largest of these looped models has nearly 200 times as many parameters as the smallest.

## How does a looped Transformer differ from a conventional Transformer?

- **Conventional Transformer.** To predict the next token, data passes through each layer of the neural network once.
- **Looped Transformer.** The same section of the network runs repeatedly, picking up where the previous pass left off.
- **The benefit.** A model may solve harder problems without getting bigger. Two extra passes through the middle four layers of an eight-layer model give it 16 layers of computation.
- **The cost.** Each extra pass takes time and computing power. The model may respond more slowly without improving its accuracy.

If you’re curious about how the same section of a neural network can produce different results on successive passes, see [How Looped Transformers Work](/en/posts/looped-transformer).

## Why do people think GPT-6.3 Astra might use looping?

According to [Does Astra Think in Loops?](https://bretkerr.substack.com/p/does-astra-think-in-loops), _The Information_ reported that Astra might use looping even before the first Astra model came out. Harry discussed two sets of evaluations in EP165.

The first Astra scored 57 on the Artificial Analysis Intelligence Index (AAII). [Version 6.2 scored 62](https://artificialanalysis.ai/articles/openai-has-the-2-model-in-the-intelligence-index-with-the-release-of-gpt-6-2-astra-and-gpt-6-2-sol) and [6.3 reached 64](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence). That put 6.3 just one point behind Claude Fable 5.2 at a quarter of the average cost per evaluation task.

The UK AI Security Institute gave the models the same set of competition math problems and **asked for answers without any intermediate steps.** [Accuracy](https://arxiv.org/html/2612.03862v1) jumped from 36.3% for GPT-5.6 Sol to 69.8% for GPT-6 Astra and then 79.2% for 6.2. This evaluation didn’t include 6.3.

In EP165, Harry suggested that Astra might already have been running more passes in 6.2, giving it more time to compute before responding. For 6.3, OpenAI may have used additional training to help the model apply that ability to tool use and code editing. I find that explanation plausible.

## What about Anthropic’s internal Model 7?

In [internal evaluations published on December 10](https://assets.claude.com/3199356bf2d4d9dcf89f3d15d1eea9c3e40e2d40.pdf#page=20), Anthropic also asked for direct answers to arithmetic problems, puzzles and code reasoning questions. Relative to Claude Opus 4.6, Model 7’s score gain was about three times that of Mythos 5.2.

**Could Model 7 use a looped Transformer too?** Neither company has confirmed that it uses looping. Scores alone make it hard to tell how much of the improvement came from architecture changes or better training methods.

## Closing thoughts

In just a few months, several AI labs brought looped Transformers into their products. Few fields move that quickly from research to commercial use. I’m excited to see what comes out of this competition.

## References

**Primary sources for this article**

- [Tech.wav EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) — How looped Transformers work, with examples
- [Tech.wav EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) — Astra’s evaluation results and speculation about its architecture

**Further reading**

- Early research and open models — [Universal Transformers](https://arxiv.org/abs/1807.03819), [Ouro](https://arxiv.org/abs/2510.25741)
- Model design — [NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16), [Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/), [Zhipu GLM-5.4](https://z.ai/blog/glm-5.4)
- Evaluations — [Artificial Analysis on GPT-6.3 Astra](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence), [UK AI Security Institute math evaluation](https://arxiv.org/html/2612.03862v1), [Anthropic’s internal evaluation, page 20](https://assets.claude.com/3199356bf2d4d9dcf89f3d15d1eea9c3e40e2d40.pdf#page=20)
