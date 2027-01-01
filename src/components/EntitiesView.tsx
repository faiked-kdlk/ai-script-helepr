import { useState } from 'react';
import { Pencil, Plus, Trash2, Check, X } from 'lucide-react';
import {
  ENTITY_LABELS,
  ENTITY_PLURALS,
  ENTITY_TEXT_COLORS,
  EntityKind,
  StoryEntity,
  TimelineEvent,
} from '../types';
import { createId } from '../data';

interface EntitiesViewProps {
  entities: StoryEntity[];
  events: TimelineEvent[];
  onAdd: (entity: StoryEntity) => void;
  onUpdate: (entity: StoryEntity) => void;
  onDelete: (id: string) => void;
  onFilterByEntity: (id: string) => void;
}

const KINDS: EntityKind[] = ['person', 'ort', 'objekt'];

export function EntitiesView({
  entities,
  events,
  onAdd,
  onUpdate,
  onDelete,
  onFilterByEntity,
}: EntitiesViewProps) {
  const [kindFilter, setKindFilter] = useState<'alle' | EntityKind>('alle');
  const [newKind, setNewKind] = useState<EntityKind>('person');
  const [newName, setNewName] = useState('');
  const [newNote, setNewNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editKind, setEditKind] = useState<EntityKind>('person');

  const countUsage = (id: string) =>
    events.filter(
      (ev) =>
        ev.subjectId === id ||
        ev.objectId === id ||
        ev.locationId === id ||
        ev.extraIds.includes(id),
    ).length;

  const filtered =
    kindFilter === 'alle' ? entities : entities.filter((e) => e.kind === kindFilter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    onAdd({
      id: createId(newKind === 'person' ? 'p' : newKind === 'ort' ? 'l' : 'o'),
      kind: newKind,
      name,
      note: newNote.trim(),
    });
    setNewName('');
    setNewNote('');
  };

  const startEdit = (entity: StoryEntity) => {
    setEditingId(entity.id);
    setEditName(entity.name);
    setEditNote(entity.note);
    setEditKind(entity.kind);
  };

  const saveEdit = () => {
    if (!editingId || !editName.trim()) return;
    onUpdate({
      id: editingId,
      kind: editKind,
      name: editName.trim(),
      note: editNote.trim(),
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-5"
      >
        <h2 className="mb-3 font-serif text-lg font-semibold tracking-tight text-[#18181B]">
          Neues Element anlegen
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[140px_1fr]">
          <select
            value={newKind}
            onChange={(e) => setNewKind(e.target.value as EntityKind)}
            aria-label="Kategorie"
            className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none"
          >
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {ENTITY_LABELS[k]}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={
              newKind === 'person'
                ? 'Name der Person…'
                : newKind === 'ort'
                  ? 'Name des Ortes…'
                  : 'Name des Objekts…'
            }
            className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Kurze Notiz (optional)…"
            className="min-h-[44px] flex-1 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E3A5F] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1E3A5F] px-5 text-sm font-medium text-white transition-colors hover:bg-[#162C49] disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
            Hinzufügen
          </button>
        </div>
      </form>

      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#ECECE8] p-1">
        <button
          type="button"
          onClick={() => setKindFilter('alle')}
          className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors ${
            kindFilter === 'alle'
              ? 'bg-white text-[#18181B] shadow-xs'
              : 'text-[#52525B] hover:text-[#18181B]'
          }`}
        >
          Alle ({entities.length})
        </button>
        {KINDS.map((k) => {
          const count = entities.filter((e) => e.kind === k).length;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setKindFilter(k)}
              className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors ${
                kindFilter === k
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              {ENTITY_PLURALS[k]} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E4E7] bg-white px-5 py-10 text-center">
          <p className="font-serif text-base text-[#3F3F46]">Noch keine Einträge in dieser Ansicht.</p>
          <p className="mt-1 text-sm text-[#71717A]">Lege oben eine Person, einen Ort oder ein Objekt an.</p>
        </div>
      ) : (
        <div className="divide-y divide-[#E4E4E7] rounded-2xl border border-[#E4E4E7] bg-white">
          {filtered.map((entity) => {
            const usage = countUsage(entity.id);
            const isEditing = editingId === entity.id;

            if (isEditing) {
              return (
                <div key={entity.id} className="space-y-3 p-4">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[130px_1fr]">
                    <select
                      value={editKind}
                      onChange={(e) => setEditKind(e.target.value as EntityKind)}
                      className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-2.5 text-sm text-[#18181B]"
                    >
                      {KINDS.map((k) => (
                        <option key={k} value={k}>
                          {ENTITY_LABELS[k]}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B]"
                    />
                  </div>
                  <input
                    type="text"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Notiz…"
                    className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B]"
                  />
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
                      onClick={saveEdit}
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
              <div key={entity.id} className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#52525B]">
                    <span className={`font-medium ${ENTITY_TEXT_COLORS[entity.kind]}`}>
                      {ENTITY_LABELS[entity.kind]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onFilterByEntity(entity.id)}
                      className="tabular-nums hover:text-[#1E3A5F] hover:underline"
                    >
                      {usage} {usage === 1 ? 'Szene' : 'Szenen'}
                    </button>
                  </div>
                  <h3 className="mt-0.5 font-serif text-base font-semibold text-[#18181B]">
                    {entity.name}
                  </h3>
                  {entity.note && (
                    <p className="mt-1 text-sm leading-relaxed text-[#52525B]">{entity.note}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => startEdit(entity)}
                    aria-label={`${entity.name} bearbeiten`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entity.id)}
                    aria-label={`${entity.name} löschen`}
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
