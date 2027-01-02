"use client";

import { useEffect, useState } from "react";
import type { Pack } from "./games";

/* ───────── Storage layer ─────────
   We store ALL packs for a game (built-ins + custom edits + user-added) under
   one localStorage key. This lets the teacher rename, delete, duplicate, or
   add brand-new packs — and keep everything through reloads.                */

type Stored<T> = {
  packs: Pack<T>[];
  active: number;
};

export function usePacks<T>(storageKey: string, builtins: Pack<T>[]) {
  const [data, setData] = useState<Stored<T>>({ packs: builtins, active: 0 });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Stored<T>;
        if (parsed?.packs && Array.isArray(parsed.packs)) {
          setData(parsed);
        }
      }
    } catch {}
    setLoaded(true);
  }, [storageKey]);

  const persist = (next: Stored<T>) => {
    setData(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  };

  const api = {
    packs: data.packs,
    active: Math.min(data.active, Math.max(0, data.packs.length - 1)),
    activePack: data.packs[Math.min(data.active, Math.max(0, data.packs.length - 1))],
    get items(): T[] {
      return api.activePack?.items ?? [];
    },
    setActive: (i: number) => persist({ ...data, active: i }),
    setItems: (items: T[]) => {
      const nextPacks = [...data.packs];
      nextPacks[data.active] = { ...nextPacks[data.active], items };
      persist({ ...data, packs: nextPacks });
    },
    renamePack: (i: number, name: string) => {
      const nextPacks = [...data.packs];
      nextPacks[i] = { ...nextPacks[i], name };
      persist({ ...data, packs: nextPacks });
    },
    deletePack: (i: number) => {
      if (data.packs.length <= 1) return;
      const nextPacks = data.packs.filter((_, j) => j !== i);
      const nextActive = Math.min(
        data.active >= i ? Math.max(0, data.active - 1) : data.active,
        nextPacks.length - 1
      );
      persist({ packs: nextPacks, active: nextActive });
    },
    duplicatePack: (i: number) => {
      const source = data.packs[i];
      const nextPacks = [...data.packs];
      nextPacks.splice(i + 1, 0, {
        name: `${source.name} (copy)`,
        items: JSON.parse(JSON.stringify(source.items)) as T[],
      });
      persist({ packs: nextPacks, active: i + 1 });
    },
    addPack: (name: string, template?: T[]) => {
      const nextPacks = [...data.packs, { name, items: template ?? [] }];
      persist({ packs: nextPacks, active: nextPacks.length - 1 });
    },
    restoreBuiltin: (builtinIdx: number) => {
      // Reset the pack at builtinIdx to its original content
      if (builtinIdx < builtins.length) {
        const nextPacks = [...data.packs];
        nextPacks[builtinIdx] = JSON.parse(JSON.stringify(builtins[builtinIdx]));
        persist({ ...data, packs: nextPacks });
      }
    },
    isBuiltin: (i: number) => {
      // A pack is "built-in" if its name matches a default's name
      return builtins.some((b) => b.name === data.packs[i]?.name) && i < builtins.length;
    },
    loaded,
  };

  return api;
}

/* ───────── PackManager UI ───────── */

/* Extract a short human-readable label from any pack item for the preview. */
function previewLabel(item: unknown): string {
  if (typeof item === "string") return item;
  if (item && typeof item === "object") {
    const o = item as Record<string, unknown>;
    const candidates = ["q", "word", "name", "event", "answer", "prompt"];
    for (const k of candidates) {
      const v = o[k];
      if (typeof v === "string" && v.trim()) return v;
    }
  }
  return "(item)";
}

export function PackManager<T>({
  manager,
  emptyTemplate,
}: {
  manager: ReturnType<typeof usePacks<T>>;
  emptyTemplate?: T[];
}) {
  const [editing, setEditing] = useState(false);
  const [showContents, setShowContents] = useState(false);
  const [renaming, setRenaming] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [newPackName, setNewPackName] = useState("");

  const beginRename = (i: number) => {
    setRenaming(i);
    setRenameValue(manager.packs[i].name);
  };
  const commitRename = () => {
    if (renaming !== null && renameValue.trim()) {
      manager.renamePack(renaming, renameValue.trim());
    }
    setRenaming(null);
  };
  const addNew = () => {
    const name = newPackName.trim() || `New Pack ${manager.packs.length + 1}`;
    manager.addPack(name, emptyTemplate);
    setNewPackName("");
  };

  const activeItems = manager.activePack?.items ?? [];

  return (
    <div className="bg-white rounded-2xl p-4 border-2 border-[#fde0e8]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-hand text-xl text-[#c8264f] mr-2">Question pack:</span>
        <select
          value={manager.active}
          onChange={(e) => manager.setActive(Number(e.target.value))}
          className="px-3 py-2 rounded-lg border-2 border-[#fde0e8] bg-white font-semibold text-[#c8264f] min-w-[220px]"
        >
          {manager.packs.map((p, i) => (
            <option key={i} value={i}>
              {p.name} ({p.items.length})
            </option>
          ))}
        </select>
        <span className="px-3 py-1.5 rounded-full bg-[#fde0e8] text-[#c8264f] text-sm font-semibold">
          {activeItems.length} item{activeItems.length === 1 ? "" : "s"}
        </span>
        <button
          onClick={() => setShowContents((v) => !v)}
          className="px-3 py-2 rounded-full bg-white border-2 border-[#fde0e8] text-[#c8264f] text-sm font-semibold hover:border-[#c8264f]"
        >
          {showContents ? "Hide contents" : "👁 View contents"}
        </button>
        <button
          onClick={() => setEditing((v) => !v)}
          className="px-3 py-2 rounded-full bg-[#fde0e8] text-[#c8264f] text-sm font-semibold hover:bg-[#f6c7d4]"
        >
          {editing ? "Done" : "⚙ Manage Packs"}
        </button>
      </div>

      {showContents && (
        <div className="mt-3 bg-[#fde0e8] rounded-xl p-3 max-h-60 overflow-y-auto">
          <p className="text-xs text-[#5a4048] mb-2">
            Contents of <span className="font-bold">{manager.activePack?.name}</span>{" "}
            — read-only preview. Use the game&apos;s <em>✎ Edit</em> button to
            change items.
          </p>
          {activeItems.length === 0 ? (
            <p className="text-sm italic text-[#5a4048]">
              This pack is empty. Click <em>✎ Edit</em> on the game to add items.
            </p>
          ) : (
            <ol className="space-y-1 list-decimal list-inside">
              {activeItems.map((item, i) => (
                <li
                  key={i}
                  className="text-sm text-[#2a1a1f] truncate"
                  title={previewLabel(item)}
                >
                  {previewLabel(item)}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {editing && (
        <div className="mt-4 space-y-3 border-t-2 border-[#fde0e8] pt-4">
          <p className="text-sm text-[#5a4048]">
            You can rename, duplicate, delete, or add brand-new packs. Edits are saved
            to this browser. Your own packs stay even if built-in ones change.
          </p>

          <ul className="space-y-2">
            {manager.packs.map((p, i) => (
              <li
                key={i}
                className="flex flex-wrap items-center gap-2 bg-[#fde0e8] rounded-lg p-2"
              >
                {renaming === i ? (
                  <>
                    <input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && commitRename()}
                      autoFocus
                      className="flex-1 min-w-[160px] px-2 py-1 border-2 border-[#c8264f] rounded font-semibold"
                    />
                    <button
                      onClick={commitRename}
                      className="px-3 py-1 rounded-full bg-[#c8264f] text-[#fdf3e7] text-xs font-semibold"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setRenaming(null)}
                      className="px-3 py-1 rounded-full bg-white text-[#c8264f] text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 min-w-[160px] font-semibold text-[#2a1a1f]">
                      {i === manager.active && "★ "}
                      {p.name}
                      <span className="text-xs text-[#5a4048] ml-2">
                        ({p.items.length} item{p.items.length === 1 ? "" : "s"})
                      </span>
                    </span>
                    <button
                      onClick={() => manager.setActive(i)}
                      className="px-3 py-1 rounded-full bg-white text-[#c8264f] text-xs font-semibold hover:bg-[#f6c7d4]"
                    >
                      Use
                    </button>
                    <button
                      onClick={() => beginRename(i)}
                      className="px-3 py-1 rounded-full bg-white text-[#c8264f] text-xs font-semibold hover:bg-[#f6c7d4]"
                    >
                      Rename
                    </button>
                    <button
                      onClick={() => manager.duplicatePack(i)}
                      className="px-3 py-1 rounded-full bg-white text-[#c8264f] text-xs font-semibold hover:bg-[#f6c7d4]"
                    >
                      Duplicate
                    </button>
                    {manager.isBuiltin(i) && (
                      <button
                        onClick={() => {
                          if (confirm(`Restore "${p.name}" to its original questions?`)) {
                            manager.restoreBuiltin(i);
                          }
                        }}
                        className="px-3 py-1 rounded-full bg-white text-[#c8264f] text-xs font-semibold hover:bg-[#f6c7d4]"
                      >
                        Restore
                      </button>
                    )}
                    {manager.packs.length > 1 && (
                      <button
                        onClick={() => {
                          if (
                            confirm(
                              `Delete "${p.name}"? This can't be undone (but built-in packs can be re-added by refreshing a fresh browser).`
                            )
                          ) {
                            manager.deletePack(i);
                          }
                        }}
                        className="px-3 py-1 rounded-full bg-white text-red-600 text-xs font-semibold hover:bg-red-50"
                      >
                        Delete
                      </button>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>

          <div className="flex gap-2 pt-2">
            <input
              value={newPackName}
              onChange={(e) => setNewPackName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addNew()}
              placeholder="New pack name (e.g. 'Chapter 7 Vocab')"
              className="flex-1 px-3 py-2 rounded-lg border-2 border-[#fde0e8] focus:border-[#c8264f] focus:outline-none"
            />
            <button
              onClick={addNew}
              className="px-4 py-2 rounded-full bg-[#c8264f] text-[#fdf3e7] font-semibold hover:bg-[#b01f44]"
            >
              + Add Pack
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
