import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { StoryVerb, TimelineEvent } from '../types';
import { createId } from '../data';

interface VerbsViewProps {
  verbs: StoryVerb[];
  events: TimelineEvent[];
  onAdd: (verb: StoryVerb) => void;
  onUpdate: (verb: StoryVerb) => void;
  onDelete: (id: string) => void;
}

const VERB_SUGGESTIONS = [
  'verrät',
  'beschützt',
  'beobachtet',
  'bricht auf zu',
  'erinnert sich an',
  'verhandelt mit',
  'zerstört',
  'flieht aus',
];

export function VerbsView({ verbs, events, onAdd, onUpdate, onDelete }: VerbsViewProps) {
  const [label, setLabel] = useState('');
  const [note, setNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editNote, setEditNote] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = label.trim();
    if (!cleaned) return;
    onAdd({ id: createId('v'), label: cleaned, note: note.trim() });
    setLabel('');
    setNote('');
  };

  const addSuggestion = (suggestion: string) => {
    const exists = verbs.some((v) => v.label.toLowerCase() === suggestion.toLowerCase());
    if (exists) return;
    onAdd({ id: createId('v'), label: suggestion, note: '' });
  };

  const countUsage = (id: string) => events.filter((ev) => ev.verbId === id).length;

  const missingSuggestions = VERB_SUGGESTIONS.filter(
    (s) => !verbs.some((v) => v.label.toLowerCase() === s.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-5">
        <h2 className="mb-3 font-serif text-lg font-semibold tracking-tight text-[#18181B]">
          Eigenes Verb hinzufügen
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="z. B. belauscht, entziffert, verzeiht…"
            className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E3A5F] focus:outline-none"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Bedeutung im Plot (optional)…"
            className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={!label.trim()}
            className="flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1E3A5F] px-5 text-sm font-medium text-white transition-colors hover:bg-[#162C49] disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
            Verb anlegen
          </button>
        </div>

        {missingSuggestions.length > 0 && (
          <div className="mt-4 border-t border-[#E4E4E7] pt-3.5">
            <p className="mb-2 text-xs text-[#52525B]">Schnell übernehmen:</p>
            <div className="flex flex-wrap gap-1.5">
              {missingSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addSuggestion(s)}
                  className="min-h-[38px] rounded-lg border border-[#E4E4E7] bg-[#F7F7F5] px-3 text-xs font-medium text-[#27272A] transition-colors hover:bg-[#ECECE8]"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </form>

      {verbs.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E4E7] bg-white px-5 py-10 text-center">
          <p className="font-serif text-base text-[#3F3F46]">Noch keine Verben definiert.</p>
          <p className="mt-1 text-sm text-[#71717A]">Ergänze oben Verben für deine Szenen-Interaktionen.</p>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E4E7] rounded-2xl border border-[#E4E4E7] bg-white">
          {verbs.map((verb) => {
            const usage = countUsage(verb.id);
            const isEditing = editingId === verb.id;

            if (isEditing) {
              return (
                <div key={verb.id} className="space-y-3 p-4">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={editLabel}
                      onChange={(e) => setEditLabel(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B]"
                    />
                    <input
                      type="text"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Notiz…"
                      className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B]"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="flex min-h-[44px] items-center gap-1 rounded-lg border border-[#E4E4E7] px-3 text-sm text-[#3F3F46]"
                    >
                      <X className="h-4 w-4" />
                      Abbrechen
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!editLabel.trim()) return;
                        onUpdate({ id: verb.id, label: editLabel.trim(), note: editNote.trim() });
                        setEditingId(null);
                      }}
                      className="flex min-h-[44px] items-center gap-1 rounded-lg bg-[#1E3A5F] px-4 text-sm font-medium text-white"
                    >
                      <Check className="h-4 w-4" />
                      Sichern
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div key={verb.id} className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#52525B]">
                    <span className="font-medium text-[#5A3B5D]">Verb</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {usage} {usage === 1 ? 'Verwendung' : 'Verwendungen'}
                    </span>
                  </div>
                  <h3 className="mt-0.5 font-serif text-base font-semibold italic text-[#18181B]">
                    {verb.label}
                  </h3>
                  {verb.note && <p className="mt-1 text-sm text-[#52525B]">{verb.note}</p>}
                </div>
                <div className="flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(verb.id);
                      setEditLabel(verb.label);
                      setEditNote(verb.note);
                    }}
                    aria-label={`${verb.label} bearbeiten`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(verb.id)}
                    aria-label={`${verb.label} löschen`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#52525B] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
