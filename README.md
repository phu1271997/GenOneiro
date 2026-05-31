# GenOneiro

GenOneiro is a decentralized AI dream-interpretation and dreams-into-action dApp for GenLayer. A dreamer submits a dream and optional journal URL; the Intelligent Contract reads symbolism references and journal context with GenLayer nondeterministic web access, asks an LLM for a structured interpretation, then deterministically grants dream points, stores a reminder, or mints a Prophecy NFT.

## Architecture

- `contracts/storage_test.py` is the minimal sanity contract to deploy first in GenLayer Studio.
- `contracts/genoneiro.py` is the main Intelligent Contract. It stores dreams, interpretations, Prophecy NFT metadata, fulfillment status, reminders, points, and admin configuration in GenLayer `TreeMap` storage.
- `frontend/` is a Vite + React + TypeScript dApp using `genlayer-js` to call contract read and write methods through an injected wallet.
- `docs/ARCHITECTURE.md` documents the data model, interpretation flow, and public functions.
- `docs/DEPLOY.md` contains the deployment checklist and failure map.

## Deploy

1. Open [GenLayer Studio](https://studio.genlayer.com/run-debug).
2. Settings -> Reset Storage -> Confirm.
3. Hard refresh the page.
4. Deploy `contracts/storage_test.py` first and confirm the transaction `Result: SUCCESS`.
5. Deploy `contracts/genoneiro.py` and confirm `Result: SUCCESS`.
6. Copy the deployed contract address into `frontend/src/genlayer.ts` at `CONTRACT_ADDRESS`.

See [docs/DEPLOY.md](/Users/peter/AI/GenOneiro/docs/DEPLOY.md) for the full procedure and troubleshooting map.

## Frontend

```bash
cd /Users/peter/AI/GenOneiro/frontend
npm install
npm run dev
```

The app defaults to `GENLAYER_ENDPOINT = "http://localhost:4000/api"` in [frontend/src/genlayer.ts](/Users/peter/AI/GenOneiro/frontend/src/genlayer.ts). Change it if your GenLayer RPC endpoint differs.

## Why Solidity Can't Do This

A normal Solidity contract cannot read arbitrary live web pages, ask an LLM to make subjective natural-language judgments, or reach consensus over those nondeterministic operations. GenLayer Intelligent Contracts can wrap web rendering and LLM prompting in validator consensus, then use the returned result to make deterministic state changes on-chain.

## Signature Notes

The current SDK reference confirms `gl.nondet.web.render(url, mode="text")`, `gl.nondet.exec_prompt(prompt, response_format="json")`, and `gl.vm.run_nondet_unsafe(leader_fn, validator_fn)`. JSON prompt calls return a dict, so `contracts/genoneiro.py` normalizes dict results with `json.dumps` before storing them as strings.
