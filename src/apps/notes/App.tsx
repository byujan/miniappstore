"use client";

import { useState } from "react";
import { useAppStorage } from "@/lib/app-sdk";

interface Note {
  id: string;
  text: string;
  updatedAt: number;
}

const EMPTY: Note[] = [];

export default function NotesApp() {
  const { value: notes, setValue: setNotes, loading } = useAppStorage(
    "notes",
    "notes",
    EMPTY
  );
  const [openId, setOpenId] = useState<string | null>(null);

  const open = openId ? notes.find((n) => n.id === openId) : null;

  function createNote() {
    const note: Note = { id: crypto.randomUUID(), text: "", updatedAt: Date.now() };
    setNotes((prev) => [note, ...prev]);
    setOpenId(note.id);
  }

  function updateText(id: string, text: string) {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, text, updatedAt: Date.now() } : n))
    );
  }

  function deleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setOpenId(null);
  }

  if (open) {
    return (
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between px-4 py-2">
          <button onClick={() => setOpenId(null)} className="text-amber-400">
            ‹ Notes
          </button>
          <button onClick={() => deleteNote(open.id)} className="text-red-400">
            Delete
          </button>
        </div>
        <textarea
          autoFocus
          value={open.text}
          onChange={(e) => updateText(open.id, e.target.value)}
          placeholder="Start typing…"
          className="flex-1 resize-none bg-transparent px-4 py-2 text-base outline-none placeholder:text-neutral-600"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-end px-4 py-2">
        <button
          onClick={createNote}
          className="rounded-full bg-amber-500 px-4 py-1.5 font-semibold text-black"
        >
          + New Note
        </button>
      </div>
      {loading ? (
        <p className="px-4 py-6 text-neutral-500">Loading…</p>
      ) : notes.length === 0 ? (
        <p className="px-4 py-6 text-neutral-500">No notes yet. Tap + New.</p>
      ) : (
        <ul className="divide-y divide-neutral-800">
          {notes.map((n) => {
            const [title, ...rest] = (n.text || "New note").split("\n");
            return (
              <li key={n.id}>
                <button
                  onClick={() => setOpenId(n.id)}
                  className="w-full px-4 py-3 text-left active:bg-neutral-900"
                >
                  <div className="truncate font-medium">{title || "New note"}</div>
                  <div className="truncate text-sm text-neutral-500">
                    {new Date(n.updatedAt).toLocaleDateString()}{" "}
                    {rest.join(" ").slice(0, 60)}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
