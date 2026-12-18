---
title: "How Looped Transformers Work: 16 Layers of Computation in an 8-Layer Model"
description: "An eight-layer example with Python pseudocode explains weight sharing and hidden states. Addition tasks, Dory and GLM-5.4 illustrate trade-offs in accuracy, training and memory."
date: 2026-12-18T00:00:00+08:00
authors: ["Luke Kong"]
categories: ["AI"]
tags: ["LLM", "Looped Transformer", "Chain of Thought", "KV Cache"]
audience: "engineer"
image: "/images/post/looped-transformer-16-to-8.jpg"
draft: false
---

> This article draws primarily on [EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) and [EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) of the Tech.wav podcast (in Mandarin). I’ve included links to the papers and public reports for further reading.

Take an eight-layer Transformer and run its middle four layers three times. Each token now goes through 16 layers of computation (2 + 4 × 3 + 2), but the model only needs to store eight layers of weights.

How can reusing the same weights help a model solve a problem it previously got wrong?

## Which computations does a looped Transformer repeat?

A conventional Transformer converts tokens into vectors and updates them layer by layer using the surrounding context. When generating text, the model uses the output at the last position to predict the next token.

In our example, layer 6 sends its output back to layer 3 on the first two passes. On the third, it passes the result to layer 7.

```text
Conventional Transformer
1 → 2 → 3 → 4 → 5 → 6 → 7 → 8

Looped Transformer
1 → 2 → [3 → 4 → 5 → 6] → 7 → 8
         ↑           │
         └───────────┘  3 passes in total
```

[Thinking Machines’ Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/) runs its middle 12 layers three times. The first six and last six run once each.

| Model                   |    Start |          Looped core |      End | Layers traversed per token |
| ----------------------- | -------: | -------------------: | -------: | -------------------------: |
| Our eight-layer example | 2 layers |  4 layers × 3 passes | 2 layers |                         16 |
| Inkling 2 Mini          | 6 layers | 12 layers × 3 passes | 6 layers |                         48 |

Inkling 2 Mini has 24 layers and an effective depth of 48. It also uses a mixture of experts (MoE), so each token activates only a subset of the experts.

MoE determines which experts process a token. Looping determines **how many times the same section of the network runs**.

### Why do the results change if the weights stay the same?

Here’s our eight-layer model in Python pseudocode. `tokens` is a single sequence, and the shape of `state` is sequence length × hidden dimension.

```python
def predict_next(tokens):
    state = first_two_layers(embed(tokens))
    for _ in range(3):
        state = middle_four_layers(state)
    state = last_two_layers(state)
    return output_head(state[-1])
```

`state` holds the hidden states, the vectors the model updates at each layer. On the first pass, `middle_four_layers` receives the output of layer 2. On the second pass, it receives the output of layer 6 from the previous pass.

The weights stay the same. What changes is **the hidden state passed in from the previous iteration**.

### How does this differ from chain of thought?

In EP163, Harry uses a SpongeBob example. The main character of a cartoon is a sponge. Who works the cash register at the restaurant where he works?

With chain-of-thought (CoT) reasoning, the model could first write “SpongeBob works at the Krusty Krab,” then use “Krusty Krab” as a clue to answer “Squidward.”

A looped Transformer can also carry those associations in its hidden states from one pass to the next and answer “Squidward” directly. Reasoning in this vector space is called latent reasoning.

Even if the model gets the answer right in three passes, we can’t tell whether those passes correspond to the character, the restaurant and the cashier.

Chain of thought adds **reasoning tokens**. Looping adds **computational depth per token**. A model can use both.

## Do extra passes improve accuracy?

The addition experiment compares separately trained architectures. The Dory experiment holds weights fixed and varies the number of passes at inference time.

### Can two layers match twelve on addition?

[Saunshi and colleagues](https://arxiv.org/html/2502.17416v1) sampled random integers from 0 to 999 and trained models to predict the sum directly, without intermediate calculations. Here are the results for adding 32 integers from Table 1 of the paper.

| Model                       | Layers with distinct weights | Layers traversed | Accuracy |
| --------------------------- | ---------------------------: | ---------------: | -------: |
| Conventional 2-layer model  |                            2 |                2 |    38.8% |
| 2 layers, 6 passes          |                            2 |               12 |    99.5% |
| Conventional 12-layer model |                           12 |               12 |     100% |

The two-layer model with six passes scored 60.7 percentage points higher than the single-pass two-layer model. It fell just 0.5 percentage points short of the 12-layer model at comparable compute.

Closed-book questions that require factual recall gave a different result. Table 3 shows that models with more independent weights retained an advantage at comparable compute.

> **Takeaway** · Extra passes can help a model apply a rule repeatedly without necessarily helping it remember more facts.

### How much does NVIDIA Dory gain going from one pass to four?

[NVIDIA tested Dory 1.0 4B](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16) with different pass counts on SWE-bench Verified, a benchmark drawn from real GitHub issues.

| Dory passes | SWE-bench Verified resolution rate | Gain over previous setting |
| ----------- | ---------------------------------: | -------------------------: |
| 1           |                              50.3% |                          — |
| 2           |                              59.5% |      9.2 percentage points |
| 4           |                              61.8% |      2.3 percentage points |

Going from one pass to four raised the resolution rate by 11.5 percentage points. The second pass accounted for 9.2 points, with the next two adding just 2.3.

> **Takeaway** · Each doubling of the pass count may yield a smaller improvement in the resolution rate.

## How does a model learn to use the previous pass?

[Figure 5 of the Huginn paper](https://arxiv.org/html/2502.05171v1) compares two failed training runs and one successful run. In the second run, training loss kept falling, but validation perplexity was nearly identical with one pass and 32 passes at inference. The model had learned to ignore the incoming hidden state.

The researchers attributed this local minimum to their initialization and normalization settings. On the third run, they changed where they applied normalization and lowered the peak learning rate. Validation perplexity then fell as they added passes.

> **Takeaway** · A model can ignore the previous pass even as training loss keeps falling.

### What can go wrong when adapting an existing model?

[Zhipu](https://z.ai/blog/glm-5.4) ran the middle 28 layers of its pretrained GLM-5 again. Directly overwriting the hidden states after each pass caused their magnitudes to grow rapidly, shifting inputs to later layers away from the distribution they saw during pretraining.

The team added a separate gate for each pass and continued training. GLM-5.4 always runs two passes, and the gates determine how much new information to write back for each token.

> **Takeaway** · Controlling the size of each update helps stabilize inputs to downstream layers when adding loops to a pretrained model.

### Is looping worth the compute on a fixed training budget?

[Xiong and colleagues ran nearly 600 training experiments](https://arxiv.org/html/2610.26030v2). Their estimates favored a conventional Transformer when training compute was fixed and model size could vary freely.

Section 6 reports a two-pass model trained with full backpropagation through both passes. Compared with a conventional Transformer, it had about 27% fewer non-embedding parameters, used about 8% more training compute and achieved slightly lower validation loss.

> **Takeaway** · Looping can trade extra training compute for a smaller model at similar validation loss.

### Does looping make reasoning harder to monitor?

A monitor can use a model’s chain of thought to infer intent. When more reasoning stays in hidden states, the written chain of thought may offer fewer clues.

[Thinking Machines used LinuxArena](https://thinkingmachines.ai/news/inkling-2-mini/) to test a specially fine-tuned version of Inkling 2 Mini and a research model with an adjustable pass count. Both were asked to attempt covert side tasks while completing software engineering assignments.

In this evaluation, the monitor, Qwen3.8-27B, detected nearly all the attempts.

> **Takeaway** · Even when some reasoning stays in hidden states, a monitor may still detect suspicious behavior through observable actions.

## Two costs to consider at deployment

Our eight-layer example saves space for weights compared with a 16-layer model with distinct weights at every layer. Two other questions matter at deployment. How much memory does the cache use, and how long does a full answer take?

### Can passes share the cache as well as the weights?

During generation, models usually store keys and values for previous tokens so attention can reuse them at the next step. Together, these stored keys and values form the KV cache.

Layer 3 receives different hidden states on each pass, so its keys and values can also differ. Storing a separate copy per pass makes the cache grow with the pass count. As contexts grow longer and concurrent requests increase, parameter count alone tells us less about how much GPU memory we’ll need.

With last-loop KV caching enabled, Dory overwrites the previous pass’s keys and values, keeping only the final pass’s cache. The cache stays at its single-pass size as the pass count increases.

GLM-5.4’s second pass reuses a subset of keys and values selected by the first pass and retains its own keys and values for the most recent context. This gives it updated local information without a second full cache for the entire context.

**Sharing weights doesn’t guarantee a shared cache.** KV cache size depends on how many keys and values each pass retains.

### Can a model finish sooner while generating fewer tokens per second?

Each pass waits for the last one to finish, which can slow down individual tokens. Total generation time also depends on how many tokens the answer needs. Suppose settings A and B both solve the same problem correctly. Here’s a hypothetical comparison of generation time alone.

| Setting | Tokens per second | Total tokens | Generation time |
| ------- | ----------------: | -----------: | --------------: |
| A       |                50 |        1,000 |      20 seconds |
| B       |                40 |          600 |      15 seconds |

B takes 25% longer per token but uses 40% fewer tokens overall, finishing five seconds sooner. If both settings had to generate 1,000 tokens, B would take 25 seconds.

A large enough drop in **total tokens per problem** can offset the extra time per token.

### Can we save extra passes for difficult decisions?

When writing code, should a predictable closing bracket get as much compute as deciding whether a boundary condition calls for `<` or `<=`?

Some models use a fixed pass count. Others let users set it at inference time. With dynamic looping, the model decides after each pass whether the current token needs another one.

The challenge is **judging whether another pass is worthwhile** before the model knows the answer.

## Closing thoughts

**A looped Transformer reuses weights to increase computational depth without adding parameters.** If a larger model won’t fit on your GPU and your task requires multistep reasoning, such as solving math problems or fixing code, looping is worth exploring.

Each pass costs compute, and the KV cache may grow. Extra passes may offer little value for factual recall or services with tight latency requirements. To compare options, run the same problems on the same hardware and measure accuracy, time per problem and peak memory use.

For a look at how these experiments might shape frontier models, see [From Open Models to GPT-6.3 Astra: Why Is Everyone Talking About Looped Transformers?](/en/posts/looped-transformer-trends).

## References

**Primary sources for this article**

- [Tech.wav EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) — 46:08 Looped Transformers, 52:23 How they work, 1:04:13 Benefits and costs
- [Tech.wav EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) — 41:18 GPT-6.3 Astra, 1:08:45 Speculation about deeper looping in Astra

**Further reading**

- Reasoning and training — [Saunshi et al. on addition](https://arxiv.org/html/2502.17416v1), [Huginn training experiments](https://arxiv.org/html/2502.05171v1), [Xiong et al. on training costs](https://arxiv.org/html/2610.26030v2)
- Model design and deployment — [Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/), [NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16), [Zhipu GLM-5.4](https://z.ai/blog/glm-5.4)
