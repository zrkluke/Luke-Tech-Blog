---
title: "How Looped Transformers Work: 16 Layers of Computation in an 8-Layer Model"
description: "An eight-layer example with Python pseudocode explains weight sharing and hidden states. Addition tasks, Dory and GLM-5.4 illustrate trade-offs in accuracy, training and memory."
date: 2026-12-18T00:00:00+08:00
updated: 2026-12-21T08:52:00+08:00
authors: ["Luke Kong"]
categories: ["AI"]
tags: ["LLM", "Looped Transformer", "Chain of Thought", "KV Cache"]
audience: "engineer"
image: "/images/post/looped-transformer-16-to-8.jpg"
draft: false
---

> This article is based primarily on [EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c) and [EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm) of Harry’s Mandarin podcast, Tech.wav. I recommend listening to both episodes for a fuller discussion of the technology, the industry and the models.

Suppose you have an eight-layer Transformer. You’d like to run 16 layers of computation, but your GPU can’t hold another eight layers of weights. What can you do?

Feed the output of layer 6 back into layer 3. Run the middle four layers three times in total.

That’s the basic idea behind a looped Transformer. The model stores eight layers of weights, yet each token goes through 16 layers of computation.

## How do eight layers add up to 16?

When a conventional Transformer predicts the next token, data moves forward from the first layer, passing through each layer once.

Here’s the path it takes in our looped model.

```text
Conventional Transformer
1 → 2 → 3 → 4 → 5 → 6 → 7 → 8

Looped Transformer
1 → 2 → [3 → 4 → 5 → 6] → 7 → 8
         ↑           │
         └───────────┘  3 passes total
```

The first two layers and the last two layers run once. The middle four run three times. That gives us **2 + 4 × 3 + 2 = 16 layers** of computation.

[Thinking Machines’ Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/) follows the same pattern.

| Model               | First layers | Looped layers | Final layers | Computational depth |
| ------------------- | -----------: | ------------: | -----------: | ------------------: |
| Eight-layer example |            2 |  4 × 3 passes |            2 |                  16 |
| Inkling 2 Mini      |            6 | 12 × 3 passes |            6 |                  48 |

Inkling 2 Mini has 24 layers and a computational depth of 48. It also uses a mixture of experts (MoE). The two designs work together because they answer different questions.

- **MoE** determines which experts process each token.
- **Looping** determines how many times the same block of layers runs.

### Why do three passes with the same weights produce different results?

Look at the assignment inside the loop in this Python pseudocode.

```python
def predict_next(tokens):
    state = first_two_layers(embed(tokens))
    for _ in range(3):
        state = middle_four_layers(state)
    state = last_two_layers(state)
    return output_head(state[-1])
```

`state` holds the model’s current representation of the text, called the hidden state. For a single sequence, each token has a vector, so the shape of `state` is sequence length × vector dimension.

Each call to `middle_four_layers` uses the same weights. What changes is the input.

- **Pass 1** takes the output of layer 2.
- **Pass 2** takes the result of the first pass.
- **Pass 3** picks up where the second pass left off.

The weights stay fixed while the hidden state changes.

### How does this differ from chain of thought?

In Tech.wav EP163, Harry uses a SpongeBob example. Here’s a paraphrase of the question in English.

> The main character of a cartoon is a sponge. Who runs the cash register at the restaurant where he works?

With chain-of-thought (CoT) reasoning, the model could first write “The character is SpongeBob, and he works at the Krusty Krab.” It could then use “Krusty Krab” as a clue and answer “Squidward.”

A looped Transformer can keep intermediate clues in its hidden state, pass them on to the next iteration and answer “Squidward” directly. Reasoning in this vector space is called latent reasoning.

Both approaches let the model spend more compute on a problem. They spend it in different places.

- **Chain of thought** generates more tokens to spell out intermediate steps.
- **Looping** runs more computation before generating each token.

A model can use both. The answer alone tells us little about what happened inside. Even if three passes produce the right answer, we can’t assume the model figured out one clue per pass.

## Do extra passes lead to more correct answers?

Two experiments help separate the effects. The first compares models with different architectures. The second holds the weights fixed and changes only the number of passes.

### Can two layers match twelve on addition?

[Saunshi and colleagues](https://arxiv.org/abs/2502.17416) sampled integers from 0 to 999 and asked models to predict the sum directly, without providing intermediate calculations.

The researchers trained three models separately. These results from Table 1 show how often each model correctly added 32 integers.

| Model                       | Computational depth | Accuracy |
| --------------------------- | ------------------: | -------: |
| Conventional 2-layer model  |                   2 |    38.8% |
| 2 layers, 6 passes          |                  12 |    99.5% |
| Conventional 12-layer model |                  12 |     100% |

On these addition problems, the looped two-layer model finished just 0.5 percentage points behind the conventional 12-layer model.

The picture changed on closed-book questions that required recalling facts. Table 3 shows that at similar compute budgets, models with more independent weights still had an advantage.

> **Takeaway** · Extra passes can help a model apply a rule repeatedly without necessarily helping it remember more facts.

### How much better does the same model get at fixing code?

[NVIDIA’s Dory 1.0 4B](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16) lets users set the number of passes. We can compare settings without retraining the model.

The benchmark, SWE-bench Verified, uses real software issues from GitHub.

| Passes | Issues resolved | Gain over previous setting |
| ------ | --------------: | -------------------------: |
| 1      |           50.3% |                          — |
| 2      |           59.5% |      9.2 percentage points |
| 4      |           61.8% |      2.3 percentage points |

Going from one pass to two raised the resolution rate by 9.2 percentage points. Two more passes added just 2.3 points.

> **Takeaway** · Each pass costs compute, but the gains can shrink.

## Will a model use a loop just because we put one in the code?

The loop took two lines of Python. In training, a model can learn to ignore the result of the previous pass entirely.

### Why did Huginn perform the same after one pass and 32?

[Figure 5 of the Huginn paper](https://arxiv.org/html/2502.05171v1) documents three training runs. The first two failed.

During the second run, training loss kept falling. Everything looked promising.

On the validation set, though, perplexity was nearly identical after one pass and 32. Even with 31 extra passes, the model barely improved at predicting the next token.

The researchers suspected that their initialization and normalization choices had led the model to ignore the previous pass.

For the third run, they moved the normalization step and lowered the peak learning rate. Validation perplexity finally fell as the pass count rose.

> **Takeaway** · Falling training loss alone can’t tell you whether a model has learned to use the loop.

### How did Z.ai add loops to a pretrained GLM-5?

[Z.ai](https://z.ai/blog/glm-5.4) reran the middle 28 layers of a pretrained GLM-5. As the team fed each result back into the loop, the magnitude of the hidden states grew rapidly.

The later layers had been trained on a particular distribution of inputs. As the values grew, those layers began receiving inputs far outside the range they had seen in training.

The team added a separate gate for each pass and continued training.

GLM-5.4 always runs two passes. For each token, the gate controls how much new information the model writes back on that pass.

> **Takeaway** · Controlling the size of each update helps keep inputs to downstream layers close to their original distribution.

### Is looping worth it on a fixed training budget?

[Xiong and colleagues ran nearly 600 training experiments](https://arxiv.org/html/2610.26030v2). They estimated that a conventional Transformer offers the best value when training compute is fixed and model size is unconstrained.

What if the model has to fit on a single GPU?

Section 6 of the paper describes a two-pass model trained with gradients flowing through both passes. Here’s how it compared with a conventional Transformer.

- **About 27% fewer parameters**, excluding embedding layers.
- **About 8% more training compute.**
- **Slightly lower validation loss**, indicating slightly better predictions on the validation data.

> **Takeaway** · When deployment limits model size, spending more compute during training can yield a smaller model with similar performance.

### Can we monitor reasoning that stays inside the model?

When a model does some of its reasoning in hidden states, its written chain of thought may give a monitor fewer clues.

[Thinking Machines](https://thinkingmachines.ai/news/inkling-2-mini/) tested this in LinuxArena.

The team fine-tuned Inkling 2 Mini and a research model with an adjustable pass count to try to carry out an extra task in secret while completing a software development assignment.

The monitor, Qwen3.8-27B, still caught nearly every attempt.

> **Takeaway** · A monitor can sometimes spot suspicious behavior from observable actions even when it can’t see the full reasoning process.

## How much does a smaller model save at deployment?

Our eight-layer model stores eight layers of weights and does 16 layers of computation.

To work out how many users one GPU can serve and how long they’ll wait, we need to look at two more things.

### Can passes share the cache as well as the weights?

As a model generates text, it stores keys and values for previous tokens so the attention mechanism can reuse them at the next step. Together, those entries form the KV cache.

Consider layer 3 in our example.

It receives a different hidden state on each pass. Even with the same weights, it can produce different keys and values each time.

If we keep a separate copy for every pass, three passes mean three sets of cache entries for the looped layers. That memory adds up as conversations get longer and more people use the model at once.

Dory and GLM-5.4 take different approaches.

- **Dory keeps only the final pass.** With Last-loop KV Caching enabled, each pass overwrites the previous keys and values. The cache stays the same size as it would for one pass.
- **GLM-5.4 reuses selected entries.** The second pass reuses some keys and values selected in the first pass and keeps its own results for the most recent part of the context. That saves it from storing a second full copy.

To estimate GPU memory use, you need both the parameter count and the amount of cache retained across passes.

### Can a model finish sooner while generating fewer tokens per second?

Suppose two models answer the same question correctly. We’ll compare generation time alone.

| Setting | Tokens per second | Total tokens | Generation time |
| ------- | ----------------: | -----------: | --------------: |
| A       |                50 |        1,000 |      20 seconds |
| B       |                40 |          600 |      15 seconds |

B generates just 40 tokens per second, but it finishes in 600 tokens. It beats A by five seconds.

If B also needed 1,000 tokens, it would take 25 seconds.

Looping adds work to each token. To deliver the answer sooner, the model has to save enough tokens to offset the extra time per step.

### Can we save extra passes for difficult decisions?

When writing code, should a model spend as much compute closing a parenthesis as it spends deciding whether a boundary check needs `<` or `<=`?

There are three ways to set the pass count.

- **Fix it in advance.** Inkling 2 Mini runs three passes for every token.
- **Let the user choose.** Dory lets the user set the pass count before a run.
- **Let the model decide.** After each pass, the model decides whether this token needs another one.

The third approach is called dynamic looping.

The hard part is deciding whether another pass is worth the cost before the model knows the answer.

## When should you use a looped Transformer?

If a larger model won’t fit on your GPU and your workload involves repeated reasoning, such as solving math problems or fixing code, a looped Transformer is worth trying. Sharing weights lets a smaller model run deeper computations.

If your workload mostly involves recalling facts, more passes may offer little benefit.

For services that need extremely low latency or handle many long conversations at once, the extra computation and cache can eat into the savings.

To compare models, run the same questions on the same GPU and measure **how many answers are correct, how long each answer takes and how much GPU memory the model uses at its peak**.

For a look at why this technology has prompted speculation about GPT-6.3 Astra, see [From Open Models to GPT-6.3 Astra: Why Is Everyone Talking About Looped Transformers?](/en/posts/looped-transformer-trends).

## References

**Primary sources for this article**

- [Tech.wav EP163](https://techwav.firstory.cc/episodes/cmwsoo3s500r101s32jotdr0c)\
  46:08 Looped Transformers, 52:23 How they work, 1:04:13 Benefits and costs.
- [Tech.wav EP165](https://techwav.firstory.cc/episodes/cmxmoyea202bv01zy3p88e1qm)\
  41:18 GPT-6.3 Astra, 1:08:45 Speculation about deeper looping in Astra.

**Further reading**

- [Saunshi et al. on addition](https://arxiv.org/html/2502.17416v1)
- [Huginn training experiments](https://arxiv.org/html/2502.05171v1)
- [Xiong et al. on training costs](https://arxiv.org/html/2610.26030v2)
- [Thinking Machines Inkling 2 Mini](https://thinkingmachines.ai/news/inkling-2-mini/)
- [NVIDIA Dory](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)
- [Z.ai GLM-5.4](https://z.ai/blog/glm-5.4)
