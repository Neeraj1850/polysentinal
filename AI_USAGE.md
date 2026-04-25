# AI Usage

This repository includes AI-assisted planning and implementation support used during the hackathon build.

## How AI was used

- brainstorming the original PolySentinel concept
- refining the product positioning toward an "AI risk desk" instead of a trading bot
- outlining the MVP scope, demo path, and architecture
- generating and polishing portions of the static frontend implementation
- drafting submission support material such as the README and this file

## What is still deterministic in this MVP

The current prototype does not rely on a live LLM to function. The following parts are deterministic and implemented locally in the frontend:

- policy prompt parsing
- agent state transitions
- trigger logic
- execution previews
- replay log generation

This was an intentional hackathon choice so the demo remains stable even without external AI or backend services.

## Planned post-hackathon AI upgrades

- structured extraction from natural-language policies using an LLM
- market-context summarization for the research agent
- adversarial review between a strategist agent and a risk agent
- explanation generation for each recommended action
- simulation and scenario generation across historical market windows

## Transparency note

Any future submission should keep this file updated and include prompts, planning artifacts, and the exact places where AI-assisted code or assets were used, in line with ETHGlobal's published AI transparency requirements.
