# Optional AI evaluation

**Application status: disabled.** The live app recommends activities with reviewed tags. Notes stay in PostgreSQL and the browser session. The evaluation module accepts a provider only when a developer explicitly supplies it. It has no public route, background process or model download.

## Candidate assessment

| Candidate | Weights, code and training materials | Serving and redistribution |
| --- | --- | --- |
| Ai2 OLMo-2-0425-1B-Instruct, revision `48d788e» | Apache-2.0 weights. Ai2 links its OLMo-core training code, open-instruct post-training code, Dolma pretraining and the specific SFT, DPO and RLVR mixes. Individual datasets retain their own terms. | The card documents Transformers support from 4.48. Transformers is Apache-2.0. Preserve license and applicable notices for any future redistribution. [Card](https://huggingface.co/allenai/OLMo-2-0425-1B-Instruct) · [Files](https://huggingface.co/allenai/OLMo-2-0425-1B-Instruct/tree/main) · [Revision history](https://huggingface.co/allenai/OLMo-2-0425-1B-Instruct/commit/48d788eca847d4d7548f375ad03d3c9312f6139e) |
| Qwen3-0.6B-GGUF | The published GGUF weights carry Apache-2.0. The card documents architecture and usage. We did not establish a complete, reproducible release of the corresponding training corpus and recipe. | The publisher documents llama.cpp, which uses MIT. Multiple quantizations have different sizes. No Qwen artifact is selected. [Card](https://huggingface.co/Qwen/Qwen3-0.6B-GGUF) · [Inference license](https://github.com/ggml-org/llama.cpp/blob/master/LICENSE) |

The selected **candidate for evaluation only** has a 2.97 GB `model.safetensors» file, plus tokenizer and configuration files. Weight storage alone is approximately 2.8 GiB. A rough CPU planning budget is 4–8 GiB of available memory for inference, depending on precision, context and runtime copies. This is an estimate. Available RAM and live latency on the target HP laptop have not been measured.

## Controlled opt-in for a future local evaluation

1. Run the shipped, offline contract evaluation with `npm run ai:eval». The seven input categories include ordinary and vague student projects, contradictory or missing evidence, injected instructions, essay reproduction requests and unsupported source claims.
2. If you elect to try a real model on your own machine, check available memory and disk, inspect the pinned model revision and its accompanying files, and use a separate evaluation environment. The publisher's Transformers example uses its chat template. The intended artifact is `allenai/OLMo-2-0425-1B-Instruct» at `48d788e», `model.safetensors», 2.97 GB. Fetch only after deciding to allocate those resources.
3. Implement `SuggestionProvider.generate» for an operator-controlled, loopback-only runtime. Pass only the user's authorized notes and the allowlisted original activity identifiers. Respect the abort signal at the runtime. The current boundary caps notes at 1,600 characters, responses at 2,048 characters, and wait time at four seconds. It validates a known guide and one short question. Failures fall back to a reviewed prompt.
4. Record runtime, pinned revision, quantization, prompt length, cold/warm latency, peak resident memory, schema validity, unsupported claims and example failures. Review the actual responses before adding a user opt-in. The application has no switch that silently starts a model.

The mock tests exercise parsing, fallback and cancellation. They provide no live-model quality, latency or memory measurements. No model weights or serving runtime are distributed here. [OLMo training and inference](https://github.com/allenai/OLMo-core) · [Post-training](https://github.com/allenai/open-instruct) · [Transformers license](https://github.com/huggingface/transformers/blob/main/LICENSE)
