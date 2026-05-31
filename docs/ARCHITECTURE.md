# GenOneiro Architecture

## Data Model

All contract storage uses GenLayer storage collections and scalar fields. `dream_nft = 0` means no Prophecy NFT has been minted, so NFT ids start at `1`.

| Area | Field | Type | Notes |
| --- | --- | --- | --- |
| Dreams | `dream_owner` | `TreeMap[u256, Address]` | Dream submitter |
| Dreams | `dream_text` | `TreeMap[u256, str]` | Submitted dream text |
| Dreams | `dream_journal_url` | `TreeMap[u256, str]` | Optional journal URL |
| Dreams | `dream_refs` | `TreeMap[u256, str]` | JSON list of symbolism URLs |
| Dreams | `dream_status` | `TreeMap[u256, str]` | `PENDING` or `INTERPRETED` |
| Dreams | `dream_interpretation` | `TreeMap[u256, str]` | JSON verdict |
| Dreams | `dream_nft` | `TreeMap[u256, u256]` | Linked NFT id, or `0` |
| NFTs | `nft_owner` | `TreeMap[u256, Address]` | Prophecy NFT owner |
| NFTs | `nft_dream` | `TreeMap[u256, u256]` | Source dream id |
| NFTs | `nft_meta` | `TreeMap[u256, str]` | JSON metadata |
| NFTs | `nft_fulfilled` | `TreeMap[u256, str]` | `UNKNOWN`, `FULFILLED`, or `MISSED` |
| Rewards | `dream_points` | `TreeMap[Address, u256]` | Internal journaling reward points |
| Reminders | `reminder_text` | `TreeMap[u256, str]` | Dream id to reminder |
| Config | `dream_count` | `u256` | Next dream id |
| Config | `nft_count` | `u256` | Next NFT id, starts at `1` |
| Config | `submit_fee` | `u256` | Required native token value |
| Config | `default_refs` | `str` | JSON list of default sources |
| Config | `admin` | `Address` | Contract admin |

## Interpretation Flow

1. `submit_dream` stores the dream in deterministic storage with status `PENDING`.
2. `interpret_dream` checks that the dream exists and is still pending.
3. Inside `gl.vm.run_nondet_unsafe`, the leader reads up to three symbolism reference URLs with `gl.nondet.web.render(url, mode="text")`.
4. If a journal URL exists, the leader reads the journal with `web.render`.
5. The leader calls `gl.nondet.exec_prompt(task, response_format="json")`. The prompt asks for JSON only: symbols, themes, emotional tone, interpretation, reflective prophecy, significance score, action, and reminder.
6. The validator checks that the nondeterministic result is a `gl.vm.Return` and contains the expected JSON keys.
7. After consensus returns, deterministic code stores the verdict, sets the dream to `INTERPRETED`, and grants `+10` dream points.
8. If the verdict action is `MINT_PROPHECY` or the score is at least `75`, the contract mints a Prophecy NFT.
9. If the action is `REMINDER`, the contract stores the reminder text.

## Verification Flow

`verify_prophecy` re-reads the dreamer's journal inside `run_nondet_unsafe`, asks the LLM whether the recorded prophecy appears fulfilled, then deterministically sets `nft_fulfilled` to `FULFILLED`, `MISSED`, or `UNKNOWN`.

## Function Reference

| Function | Type | Purpose |
| --- | --- | --- |
| `set_submit_fee(fee: u256)` | Write | Admin-only fee update |
| `set_default_refs(refs_json: str)` | Write | Admin-only default source list update |
| `submit_dream(dream_text: str, journal_url: str, reference_urls_json: str) -> u256` | Payable write | Store a pending dream |
| `interpret_dream(dream_id: u256) -> str` | Write | Read sources, prompt LLM, store interpretation, mint/remind/archive |
| `transfer_prophecy(nft_id: u256, to: Address)` | Write | Transfer a Prophecy NFT |
| `verify_prophecy(nft_id: u256) -> str` | Write | Judge fulfillment from latest journal context |
| `get_dream_status(dream_id: u256) -> str` | View | Read dream status |
| `get_dream_interpretation(dream_id: u256) -> str` | View | Read interpretation JSON |
| `get_dream_nft(dream_id: u256) -> u256` | View | Read linked Prophecy NFT id |
| `get_reminder(dream_id: u256) -> str` | View | Read reminder text |
| `get_nft_owner(nft_id: u256) -> Address` | View | Read NFT owner |
| `get_nft_dream(nft_id: u256) -> u256` | View | Read source dream id |
| `get_nft_meta(nft_id: u256) -> str` | View | Read NFT metadata JSON |
| `get_nft_fulfilled(nft_id: u256) -> str` | View | Read fulfillment status |
| `get_points(who: Address) -> u256` | View | Read dream points |
| `get_dream_count() -> u256` | View | Read next dream id |
| `get_nft_count() -> u256` | View | Read next NFT id |
