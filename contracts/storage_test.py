# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *


class Contract(gl.Contract):
    counter: u256
    label: str
    notes: DynArray[str]
    scores: TreeMap[str, u256]

    def __init__(self):
        self.counter = u256(0)
        self.label = "genoneiro-sanity"

    @gl.public.view
    def get_counter(self) -> u256:
        return self.counter

    @gl.public.view
    def get_label(self) -> str:
        return self.label

    @gl.public.view
    def get_notes(self) -> DynArray[str]:
        return self.notes

    @gl.public.write
    def bump(self, by: u256):
        self.counter += by

    @gl.public.write
    def add_note(self, note: str):
        self.notes.append(note)

    @gl.public.write
    def set_score(self, who: str, value: u256):
        self.scores[who] = value

    @gl.public.view
    def get_score(self, who: str) -> u256:
        return self.scores.get(who, u256(0))
