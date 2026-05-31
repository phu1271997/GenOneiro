# Deploy GenOneiro

## Procedure

1. Open `https://studio.genlayer.com/run-debug`.
2. **Settings -> Reset Storage -> Confirm.**
3. **Hard refresh** (Cmd+Shift+R / Ctrl+Shift+F5).
4. Deploy `contracts/storage_test.py` **FIRST** to confirm the environment works.
5. If the sanity contract succeeds -> deploy `contracts/genoneiro.py`.
6. After deploy, **click the transaction** in the sidebar and confirm `Result: SUCCESS` (not merely `Status: FINALIZED`).
7. If `Result: ERROR` -> read the traceback and map it to a rule.

## 7-Rules Cheatsheet

For every `.py` Intelligent Contract:

1. First line exactly `# v0.2.16`; second line the `Depends` comment; then `from genlayer import *`.
2. Never reassign `TreeMap()` or `DynArray()` in `__init__`; initialize scalars only.
3. No `float` in public method signatures.
4. Public method types only: `str`, `bool`, `bytes`, `int`, sized ints, `Address`, `DynArray[T]`, `TreeMap[K, V]`.
5. Storage uses `TreeMap` / `DynArray`, never raw `dict` / `list`.
6. Main class must be exactly `class Contract(gl.Contract)`.
7. All `gl.nondet.*` calls must be wrapped inside `gl.vm.run_nondet_unsafe`; apply state changes after the nondeterministic block returns.

Also obey Rule 13: never `import genlayer` or `import genlayer as gl`; use only `from genlayer import *`.

## Troubleshooting Map

- `Contract Queues not found` -> Rule 1 (missing `# v0.2.16`).
- `AssertionError: TreeMap <- TreeMap` -> Rule 2 (reassigned TreeMap/DynArray in `__init__`).
- schema / compile error -> Rules 3, 4, 5 (forbidden types: float / list / dict / custom class).
- "cannot find entry point" -> Rule 6 (class must be named `Contract`).
- `AttributeError: module 'genlayer' has no attribute 'Contract'` -> Rule 13 (aliased/duplicate import).
- nondet "CRASH" / direct-call error -> Rule 7 (wrap in `gl.vm.run_nondet_unsafe`).
- Worked yesterday, fails today -> Reset Storage + Hard refresh.

## Frontend Wiring

After deploying `contracts/genoneiro.py`, paste the deployed address into:

`/Users/peter/AI/GenOneiro/frontend/src/genlayer.ts`

```ts
export const CONTRACT_ADDRESS = "PASTE_DEPLOYED_ADDRESS_HERE";
```

Then run:

```bash
cd /Users/peter/AI/GenOneiro/frontend
npm install
npm run dev
```
