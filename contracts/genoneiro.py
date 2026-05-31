# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *
import json


class Contract(gl.Contract):
    dream_owner: TreeMap[u256, Address]
    dream_text: TreeMap[u256, str]
    dream_journal_url: TreeMap[u256, str]
    dream_refs: TreeMap[u256, str]
    dream_status: TreeMap[u256, str]
    dream_interpretation: TreeMap[u256, str]
    dream_nft: TreeMap[u256, u256]

    nft_owner: TreeMap[u256, Address]
    nft_dream: TreeMap[u256, u256]
    nft_meta: TreeMap[u256, str]
    nft_fulfilled: TreeMap[u256, str]

    dream_points: TreeMap[Address, u256]
    reminder_text: TreeMap[u256, str]

    dream_count: u256
    nft_count: u256
    submit_fee: u256
    default_refs: str
    admin: Address

    def __init__(self):
        self.dream_count = u256(0)
        self.nft_count = u256(1)
        self.submit_fee = u256(0)
        self.default_refs = (
            '["https://en.wikipedia.org/wiki/Dream_interpretation",'
            '"https://en.wikipedia.org/wiki/Oneiromancy",'
            '"https://en.wikipedia.org/wiki/Dream_dictionary"]'
        )
        self.admin = gl.message.sender_address

    @gl.public.write
    def set_submit_fee(self, fee: u256):
        assert gl.message.sender_address == self.admin, "not admin"
        self.submit_fee = fee

    @gl.public.write
    def set_default_refs(self, refs_json: str):
        assert gl.message.sender_address == self.admin, "not admin"
        self.default_refs = refs_json

    @gl.public.write.payable
    def submit_dream(self, dream_text: str, journal_url: str, reference_urls_json: str) -> u256:
        assert gl.message.value >= self.submit_fee, "insufficient submit fee"
        assert dream_text != "", "empty dream"

        dream_id = self.dream_count
        self.dream_owner[dream_id] = gl.message.sender_address
        self.dream_text[dream_id] = dream_text
        self.dream_journal_url[dream_id] = journal_url
        self.dream_refs[dream_id] = reference_urls_json if reference_urls_json else self.default_refs
        self.dream_status[dream_id] = "PENDING"
        self.dream_interpretation[dream_id] = ""
        self.dream_nft[dream_id] = u256(0)
        self.dream_count = dream_id + u256(1)
        return dream_id

    @gl.public.write
    def interpret_dream(self, dream_id: u256) -> str:
        assert dream_id < self.dream_count, "dream not found"
        assert self.dream_status[dream_id] == "PENDING", "not pending"

        text = self.dream_text[dream_id]
        journal_url = self.dream_journal_url[dream_id]
        refs_json = self.dream_refs[dream_id]

        def leader_fn():
            refs_context = ""
            try:
                refs = json.loads(refs_json)
            except Exception:
                refs = []

            for url in refs[:3]:
                try:
                    page = gl.nondet.web.render(str(url), mode="text")
                    refs_context += "\n[SOURCE " + str(url) + "]\n" + page[:2500] + "\n"
                except Exception:
                    refs_context += "\n[SOURCE " + str(url) + "] unavailable\n"

            journal_context = ""
            if journal_url:
                try:
                    journal_context = gl.nondet.web.render(journal_url, mode="text")[:3000]
                except Exception:
                    journal_context = ""

            task = (
                "You are a thoughtful, culturally-aware dream interpreter. "
                "Interpret the DREAM using the SYMBOLISM SOURCES and, when present, the dreamer's JOURNAL. "
                "Ground symbol meanings in the provided sources when possible. Keep the tone empathetic, "
                "reflective, and non-clinical. Never give medical, psychiatric, financial, legal, or "
                "deterministic life advice; frame the prophecy as reflective and inspirational, not a guarantee. "
                "Choose MINT_PROPHECY only for vivid, emotionally significant dreams with high significance. "
                "Otherwise choose REMINDER for a helpful reflective action or ARCHIVE for a low-stakes dream.\n\n"
                "DREAM:\n" + text + "\n\n"
                "SYMBOLISM SOURCES:\n" + refs_context + "\n\n"
                "JOURNAL CONTEXT:\n" + journal_context + "\n\n"
                "Return ONLY valid JSON, no markdown fences and no prose outside JSON, with exactly these keys: "
                '{"symbols":[{"symbol":"string","meaning":"string"}],'
                '"themes":["string"],'
                '"emotional_tone":"string",'
                '"interpretation":"short paragraph",'
                '"prophecy":"one evocative sentence about the near future",'
                '"significance_score":0,'
                '"action":"MINT_PROPHECY|REMINDER|ARCHIVE",'
                '"reminder":"string"}'
            )
            return gl.nondet.exec_prompt(task, response_format="json")

        def validator_fn(leader_result) -> bool:
            if not isinstance(leader_result, gl.vm.Return):
                return False
            value = leader_result.calldata
            if isinstance(value, str):
                try:
                    value = json.loads(value)
                except Exception:
                    return False
            if not isinstance(value, dict):
                return False
            return (
                "symbols" in value
                and "themes" in value
                and "emotional_tone" in value
                and "interpretation" in value
                and "prophecy" in value
                and "significance_score" in value
                and "action" in value
                and "reminder" in value
            )

        verdict_raw = gl.vm.run_nondet_unsafe(leader_fn, validator_fn)
        verdict_str = verdict_raw if isinstance(verdict_raw, str) else json.dumps(verdict_raw)

        self.dream_interpretation[dream_id] = verdict_str
        self.dream_status[dream_id] = "INTERPRETED"

        owner = self.dream_owner[dream_id]
        self.dream_points[owner] = self.dream_points.get(owner, u256(0)) + u256(10)

        try:
            verdict = json.loads(verdict_str)
        except Exception:
            return verdict_str

        action = str(verdict.get("action", "ARCHIVE"))
        score = int(verdict.get("significance_score", 0))

        if action == "MINT_PROPHECY" or score >= 75:
            nft_id = self.nft_count
            self.nft_owner[nft_id] = owner
            self.nft_dream[nft_id] = dream_id
            self.nft_meta[nft_id] = verdict_str
            self.nft_fulfilled[nft_id] = "UNKNOWN"
            self.dream_nft[dream_id] = nft_id
            self.nft_count = nft_id + u256(1)
        elif action == "REMINDER":
            self.reminder_text[dream_id] = str(verdict.get("reminder", ""))

        return verdict_str

    @gl.public.write
    def transfer_prophecy(self, nft_id: u256, to: Address):
        assert nft_id > u256(0) and nft_id < self.nft_count, "nft not found"
        assert self.nft_owner[nft_id] == gl.message.sender_address, "not owner"
        self.nft_owner[nft_id] = to

    @gl.public.write
    def verify_prophecy(self, nft_id: u256) -> str:
        assert nft_id > u256(0) and nft_id < self.nft_count, "nft not found"

        dream_id = self.nft_dream[nft_id]
        journal_url = self.dream_journal_url[dream_id]
        meta = self.nft_meta[nft_id]

        def leader_fn():
            journal_context = ""
            if journal_url:
                try:
                    journal_context = gl.nondet.web.render(journal_url, mode="text")[:4000]
                except Exception:
                    journal_context = ""

            task = (
                "Given this PROPHECY metadata JSON and the dreamer's latest JOURNAL, judge whether the "
                "prophecy appears to have come true. Be conservative and treat ambiguous evidence as UNKNOWN.\n\n"
                "PROPHECY:\n" + meta + "\n\n"
                "JOURNAL:\n" + journal_context + "\n\n"
                'Return ONLY valid JSON: {"fulfilled":"FULFILLED|MISSED|UNKNOWN","reasoning":"string"}'
            )
            return gl.nondet.exec_prompt(task, response_format="json")

        def validator_fn(leader_result) -> bool:
            if not isinstance(leader_result, gl.vm.Return):
                return False
            value = leader_result.calldata
            if isinstance(value, str):
                try:
                    value = json.loads(value)
                except Exception:
                    return False
            if not isinstance(value, dict):
                return False
            return "fulfilled" in value and "reasoning" in value

        out_raw = gl.vm.run_nondet_unsafe(leader_fn, validator_fn)
        out_str = out_raw if isinstance(out_raw, str) else json.dumps(out_raw)

        try:
            status = str(json.loads(out_str).get("fulfilled", "UNKNOWN"))
        except Exception:
            status = "UNKNOWN"
        if status not in ("FULFILLED", "MISSED", "UNKNOWN"):
            status = "UNKNOWN"
        self.nft_fulfilled[nft_id] = status
        return out_str

    @gl.public.view
    def get_dream_status(self, dream_id: u256) -> str:
        return self.dream_status.get(dream_id, "")

    @gl.public.view
    def get_dream_interpretation(self, dream_id: u256) -> str:
        return self.dream_interpretation.get(dream_id, "")

    @gl.public.view
    def get_dream_nft(self, dream_id: u256) -> u256:
        return self.dream_nft.get(dream_id, u256(0))

    @gl.public.view
    def get_reminder(self, dream_id: u256) -> str:
        return self.reminder_text.get(dream_id, "")

    @gl.public.view
    def get_nft_owner(self, nft_id: u256) -> Address:
        return self.nft_owner[nft_id]

    @gl.public.view
    def get_nft_dream(self, nft_id: u256) -> u256:
        return self.nft_dream[nft_id]

    @gl.public.view
    def get_nft_meta(self, nft_id: u256) -> str:
        return self.nft_meta.get(nft_id, "")

    @gl.public.view
    def get_nft_fulfilled(self, nft_id: u256) -> str:
        return self.nft_fulfilled.get(nft_id, "")

    @gl.public.view
    def get_points(self, who: Address) -> u256:
        return self.dream_points.get(who, u256(0))

    @gl.public.view
    def get_dream_count(self) -> u256:
        return self.dream_count

    @gl.public.view
    def get_nft_count(self) -> u256:
        return self.nft_count
