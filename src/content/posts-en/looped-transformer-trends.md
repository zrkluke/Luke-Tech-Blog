---
title: "From Open Models to GPT-6.3 Astra: Why Is Everyone Talking About Looped Transformers?"
description: "Trace looping from early research and open models to Elon Musk’s plans for Grok 4.9 and Grok 3.6T, then explore what the benchmarks suggest about GPT-6.3 Astra and Model 7."
date: 2026-12-18T00:01:00+08:00
updated: 2026-12-22T08:00:46+08:00
authors: ["Luke Kong"]
categories: ["Tech Perspectives", "AI"]
tags: ["LLM", "Looped Transformer", "Thinking Machines", "GPT-6.3 Astra"]
audience: "non-technical"
image: "/images/post/looped-transformer-trends-v3-en.jpg"
draft: false
---

> This article is based primarily on [EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) and [EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) of Harry’s Mandarin podcast, Tech.wav. I recommend listening to both episodes for a fuller discussion of the technology, the industry and the models.

In just over a month, NVIDIA, Thinking Machines and Z.ai each announced a model built with a looped Transformer.

In December, Elon Musk said that Grok 4.9 and a forthcoming 3.6-trillion-parameter model both use looping.

An idea that researchers were exploring in university labs is starting to shape how frontier AI labs build their next generation of models.

Some people suspect that OpenAI’s latest GPT-6.3 Astra and Anthropic’s unreleased Model 7 use a similar design.

Why are so many AI labs interested in looping?

## How long did it take to go from research to commercial models?

The idea behind looped Transformers dates back to 2018.

### 2018–2025 · Researchers put the idea to the test

- **July 2018 · [Universal Transformers](https://arxiv.org/abs/1807.03819)**\
  The authors proposed running the same section of a neural network repeatedly.

- **January 2023 · [Looped Transformers as Programmable Computers](https://arxiv.org/abs/2301.13196)**\
  Researchers showed how a Transformer could use loops to simulate a simple computer.

- **February 2025 · [Huginn](https://arxiv.org/abs/2502.05171) and [research on looped reasoning](https://arxiv.org/abs/2502.17416)**\
  Researchers tested whether giving a model more passes could improve its mathematical reasoning.

### 2025–2026 · AI labs start releasing models

- **October 29, 2025 · [ByteDance Ouro](https://arxiv.org/abs/2510.25741)**\
  ByteDance published a paper and open-sourced a family of looped language models.

- **October 16, 2026 · [NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)**\
  NVIDIA released the model weights and let users choose how many passes to run.

- **November 20, 2026 · [Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/)**\
  Thinking Machines released a model that runs three passes and a research version with an adjustable pass count.

- **November 23, 2026 · [Z.ai GLM-5.4](https://z.ai/blog/glm-5.4)**\
  Z.ai introduced looping in its flagship model. The weights were unavailable at launch.

### December 2026 · Elon Musk shares plans for two Grok models

On December 18, Musk [posted Grok’s development timeline on X](https://x.com/elonmusk/status/2133743338071212488). Here are two excerpts from [an archived copy](https://nitter.cf/elonmusk/status/2133743338071212488).

> Grok 1.8T, which is looped […] releases in about 3 or 4 weeks as Grok 4.9.
>
> Grok 3.6T (looped) starts training on Christmas Eve.

Musk expected Grok 4.9 to move from pretraining to reinforcement learning before a release in early to mid-January 2027. For Grok 3.6T, a model twice the size, he gave only a planned training start date.

### Which labs have publicly announced looped models?

| AI lab            | Model          |        Parameters | Public status                           |
| ----------------- | -------------- | ----------------: | --------------------------------------- |
| NVIDIA            | Dory           |         4 billion | Weights released                        |
| Thinking Machines | Inkling 2 Mini |      26.4 billion | Released                                |
| Z.ai              | GLM-5.4        | About 750 billion | Released                                |
| xAI               | Grok 4.9       |      1.8 trillion | Still in training as of December 18     |
| xAI               | Grok 3.6T      |      3.6 trillion | Training scheduled to start December 24 |

xAI’s planned Grok 3.6T has 900 times as many parameters as NVIDIA’s Dory. Why would models ranging from 4 billion to 3.6 trillion parameters all run the same section of a neural network repeatedly?

## How does a looped Transformer differ from a conventional Transformer?

Imagine an AI model with eight layers.

- **Conventional Transformer**\
  Data travels from the first layer to the eighth, passing through each layer once.

- **Looped Transformer**\
  The model runs the middle four layers three times. Each pass picks up where the previous one left off.

Those eight layers now do the equivalent of 16 layers of computation.

What do we gain?

- **More computation without a bigger model.** Reusing the same layers increases computational depth.
- **A better shot at harder problems.** This can help with math and coding tasks that take several reasoning steps.
- **Control over the trade-off between speed and accuracy.** Some models let users choose the number of passes.

There are two costs to keep in mind.

- **Answers can take longer.** Each extra pass takes time and compute.
- **Returns can diminish.** Extra passes don’t guarantee more correct answers.

If you’re curious about why running the same section of a neural network multiple times can produce different results, see [How Looped Transformers Work: 16 Layers of Computation in an 8-Layer Model](/en/posts/looped-transformer).

## Why do people think GPT-6.3 Astra might use looping?

Even before the first Astra launched, The Information reported that OpenAI might be using a looped architecture, according to [Does Astra Think in Loops?](https://bretkerr.substack.com/p/does-astra-think-in-loops).

After GPT-6.3 Astra came out, Harry discussed two sets of results on Tech.wav EP165.

### 1. Higher scores at a low cost per task

Artificial Analysis measures performance across a range of AI tasks with its Artificial Analysis Intelligence Index (AAII).

Here’s how successive versions of Astra scored.

| Model                                                                                                                                                      | AAII score |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------: |
| GPT-6 Astra                                                                                                                                                |         57 |
| [GPT-6.2 Astra](https://artificialanalysis.ai/articles/openai-has-the-2-model-in-the-intelligence-index-with-the-release-of-gpt-6-2-astra-and-gpt-6-2-sol) |         62 |
| [GPT-6.3 Astra](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence)                                                          |         64 |
| Claude Fable 5.2                                                                                                                                           |         65 |

Astra gained seven points between its first release and 6.3.

What caught my eye was the price. **GPT-6.3 Astra scored just one point below Claude Fable 5.2 at a quarter of the average cost per benchmark task.**

### 2. A big jump in math scores without showing the work

Ask an AI model to solve a math problem and you’ll often see it write out the calculations before giving an answer.

What happens if it has to skip those steps in its response?

The [UK AI Security Institute](https://arxiv.org/html/2612.03862v1) gave several models the same set of competition math problems and asked for just the answers.

| Model         | Accuracy |
| ------------- | -------: |
| GPT-5.6 Sol   |    36.3% |
| GPT-6 Astra   |    69.8% |
| GPT-6.2 Astra |    79.2% |

Accuracy rose by nearly 43 percentage points from GPT-5.6 Sol to GPT-6.2 Astra. The study didn’t include GPT-6.3 Astra.

What does this have to do with looping?

Even when a model can only output the final answer, it can still run several passes internally before responding. A looped Transformer gives it a way to do that.

### Could OpenAI have simply changed the number of passes?

Harry put forward a hypothesis on EP165 that I find convincing.

- **GPT-6.2 Astra** may have run more passes, giving the model more opportunities to reason before answering.
- **GPT-6.3 Astra** may then have received additional training to improve its ability to use tools and edit code.

If that’s what happened, OpenAI could build on an existing model and release more capable versions quickly by adjusting the pass count and refining the model with further training.

## Is Anthropic taking the same approach with its next model?

Anthropic described a similar experiment in its [December 10 report on internal evaluations, page 20](https://assets.claude.com/3199356bf2d4d9dcf89f3d15d1eea9c3e40e2d40.pdf#page=20).

The researchers asked models to answer arithmetic, puzzle and code reasoning questions without writing out intermediate steps.

Using Claude Opus 4.6 as the baseline, **the score gain for Anthropic’s internal Model 7 was about three times the gain for Mythos 5.2.**

Could Model 7 use a looped Transformer too?

Neither OpenAI nor Anthropic has confirmed it. Scores alone can’t tell us whether the gains came from a change in architecture or better training methods.

## Closing thoughts

Eight years have passed since that early paper on looping.

In just two months, NVIDIA released the Dory weights, Thinking Machines and Z.ai launched new models, and Musk announced plans for two Grok models.

In many fields, it’s rare to see a new technology reach commercial products in a matter of months. That’s what excites me about this round of AI development.

I’m looking forward to seeing what these labs come up with as they compete.

## References

**Primary sources for this article**

- [Tech.wav EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) — How looped Transformers work, their benefits and costs, and examples of models that use them
- [Tech.wav EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) — GPT-6.3 Astra’s benchmark results and the hypothesis that it uses looping

**Grok development timeline**

- Elon Musk’s [December 18, 2026 post on X](https://x.com/elonmusk/status/2133743338071212488) ([archived copy](https://nitter.cf/elonmusk/status/2133743338071212488))

**Further reading**

- [Universal Transformers](https://arxiv.org/abs/1807.03819)
- [ByteDance Ouro](https://arxiv.org/abs/2510.25741)
- [NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)
- [Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/)
- [Z.ai GLM-5.4](https://z.ai/blog/glm-5.4)
- [Artificial Analysis on GPT-6.3 Astra](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence)
- [UK AI Security Institute math evaluation](https://arxiv.org/html/2612.03862v1)
- [Anthropic’s internal evaluation](https://assets.claude.com/3199356bf2d4d9dcf89f3d15d1eea9c3e40e2d40.pdf#page=20)
