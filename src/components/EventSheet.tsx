import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  ENTITY_LABELS,
  EntityKind,
  StoryEntity,
  StoryVerb,
  TimelineEvent,
} from '../types';
import { createId } from '../data';

interface EventSheetProps {
  open: boolean;
  editingEvent: TimelineEvent | null;
  entities: StoryEntity[];
  verbs: StoryVerb[];
  suggestedChapter: string;
  onClose: () => void;
  onSave: (event: TimelineEvent) => void;
  onDelete: (id: string) => void;
  onQuickAddEntity: (entity: StoryEntity) => void;
  onQuickAddVerb: (verb: StoryVerb) => void;
}

export function EventSheet({
  open,
  editingEvent,
  entities,
  verbs,
  suggestedChapter,
  onClose,
  onSave,
  onDelete,
  onQuickAddEntity,
  onQuickAddVerb,
}: EventSheetProps) {
  const [chapter, setChapter] = useState(suggestedChapter);
  const [timeLabel, setTimeLabel] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [verbId, setVerbId] = useState('');
  const [objectId, setObjectId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [scriptNote, setScriptNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [quickVerb, setQuickVerb] = useState('');
  const [showQuickEntity, setShowQuickEntity] = useState(false);
  const [quickEntityName, setQuickEntityName] = useState('');
  const [quickEntityKind, setQuickEntityKind] = useState<EntityKind>('person');

  useEffect(() => {
    if (!open) return;
    setConfirmDelete(false);
    setShowQuickEntity(false);
    setQuickVerb('');
    setQuickEntityName('');

    if (editingEvent) {
      setChapter(editingEvent.chapter);
      setTimeLabel(editingEvent.timeLabel);
      setSubjectId(editingEvent.subjectId);
      setVerbId(editingEvent.verbId);
      setObjectId(editingEvent.objectId);
      setLocationId(editingEvent.locationId);
      setExtraIds(editingEvent.extraIds);
      setScriptNote(editingEvent.scriptNote);
    } else {
      const firstPerson = entities.find((e) => e.kind === 'person')?.id ?? entities[0]?.id ?? '';
      const firstVerb = verbs[0]?.id ?? '';
      setChapter(suggestedChapter || 'Kapitel 1');
      setTimeLabel('');
      setSubjectId(firstPerson);
      setVerbId(firstVerb);
      setObjectId('');
      setLocationId('');
      setExtraIds([]);
      setScriptNote('');
    }
  }, [open, editingEvent, entities, verbs, suggestedChapter]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const places = entities.filter((e) => e.kind === 'ort');
  const getEntityName = (id: string) => entities.find((e) => e.id === id)?.name ?? '';
  const getVerbLabel = (id: string) => verbs.find((v) => v.id === id)?.label ?? '';

  const toggleExtra = (id: string) => {
    setExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleAddQuickVerb = () => {
    const label = quickVerb.trim();
    if (!label) return;
    const existing = verbs.find((v) => v.label.toLowerCase() === label.toLowerCase());
    if (existing) {
      setVerbId(existing.id);
      setQuickVerb('');
      return;
    }
    const created: StoryVerb = { id: createId('v'), label, note: '' };
    onQuickAddVerb(created);
    setVerbId(created.id);
    setQuickVerb('');
  };

  const handleAddQuickEntity = () => {
    const name = quickEntityName.trim();
    if (!name) return;
    const created: StoryEntity = {
      id: createId(quickEntityKind === 'person' ? 'p' : quickEntityKind === 'ort' ? 'l' : 'o'),
      kind: quickEntityKind,
      name,
      note: '',
    };
    onQuickAddEntity(created);
    if (!subjectId) {
      setSubjectId(created.id);
    } else if (!objectId) {
      setObjectId(created.id);
    } else if (quickEntityKind === 'ort' && !locationId) {
      setLocationId(created.id);
    } else {
      setExtraIds((prev) => [...prev, created.id]);
    }
    setQuickEntityName('');
    setShowQuickEntity(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedExtras = extraIds.filter(
      (id) => id !== subjectId && id !== objectId && id !== locationId,
    );
    onSave({
      id: editingEvent ? editingEvent.id : createId('ev'),
      chapter: chapter.trim() || 'Kapitel 1',
      timeLabel: timeLabel.trim(),
      subjectId,
      verbId,
      objectId,
      locationId,
      extraIds: cleanedExtras,
      scriptNote: scriptNote.trim(),
    });
    onClose();
  };

  const previewSubject = getEntityName(subjectId) || 'Wer';
  const previewVerb = getVerbLabel(verbId) || 'tut etwas';
  const previewObject = getEntityName(objectId);
  const previewPlace = getEntityName(locationId);

  const groupedEntities: { kind: EntityKind; items: StoryEntity[] }[] = [
    { kind: 'person', items: entities.filter((e) => e.kind === 'person') },
    { kind: 'objekt', items: entities.filter((e) => e.kind === 'objekt') },
    { kind: 'ort', items: entities.filter((e) => e.kind === 'ort') },
  ];

  const availableExtras = entities.filter(
    (e) => e.id !== subjectId && e.id !== objectId && e.id !== locationId,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-enter flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:max-w-xl md:rounded-2xl">
        <div className="flex justify-center pt-2.5 md:hidden" aria-hidden="true">
          <div className="h-1.5 w-10 rounded-full bg-[#D4D4D8]" />
        </div>

        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
          <h2 id="event-sheet-title" className="font-serif text-xl font-semibold tracking-tight text-[#18181B]">
            {editingEvent ? 'Szene bearbeiten' : 'Neue Interaktion'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <div className="rounded-xl bg-[#F7F7F5] px-4 py-3 text-sm leading-relaxed text-[#27272A]">
              <div className="mb-1 text-xs font-medium text-[#52525B]">Vorschau</div>
              <p className="font-serif text-base">
                <span className="font-semibold text-[#1E3A5F]">{previewSubject}</span>{' '}
                <em className="text-[#5A3B5D]">{previewVerb}</em>
                {previewObject ? (
                  <>
                    {' '}
                    <span className="font-semibold text-[#18181B]">{previewObject}</span>
                  </>
                ) : null}
                {previewPlace ? (
                  <span className="text-[#52525B]"> · {previewPlace}</span>
                ) : null}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#52525B]">Kapitel / Akt</span>
                <input
                  type="text"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="z. B. Kapitel 1"
                  className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E3A5F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]/20"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#52525B]">Zeitpunkt</span>
                <input
                  type="text"
                  value={timeLabel}
                  onChange={(e) => setTimeLabel(e.target.value)}
                  placeholder="z. B. Tag 1 · 18:40"
                  className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E3A5F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]/20"
                />
              </label>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#52525B]">Beteiligte Elemente</span>
                <button
                  type="button"
                  onClick={() => setShowQuickEntity((v) => !v)}
                  className="flex min-h-[36px] items-center gap-1 whitespace-nowrap px-2 text-xs font-medium text-[#1E3A5F] hover:underline focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Element anlegen
                </button>
              </div>

              {showQuickEntity && (
                <div className="rounded-xl border border-[#E4E4E7] bg-[#F7F7F5] p-3">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[120px_1fr_auto]">
                    <select
                      value={quickEntityKind}
                      onChange={(e) => setQuickEntityKind(e.target.value as EntityKind)}
                      className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-2.5 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none"
                    >
                      <option value="person">Person</option>
                      <option value="ort">Ort</option>
                      <option value="objekt">Objekt</option>
                    </select>
                    <input
                      type="text"
                      value={quickEntityName}
                      onChange={(e) => setQuickEntityName(e.target.value)}
                      placeholder="Name eingeben…"
                      className="min-h-[44px] rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddQuickEntity}
                      className="min-h-[44px] whitespace-nowrap rounded-lg bg-[#1E3A5F] px-4 text-sm font-medium text-white hover:bg-[#162C49]"
                    >
                      Hinzufügen
                    </button>
                  </div>
                </div>
              )}

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#52525B]">Akteur (Subjekt)</span>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]/20"
                >
                  <option value="">Bitte wählen…</option>
                  {groupedEntities.map((group) =>
                    group.items.length > 0 ? (
                      <optgroup key={group.kind} label={ENTITY_LABELS[group.kind]}>
                        {group.items.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </optgroup>
                    ) : null,
                  )}
                </select>
              </label>

              <div>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#52525B]">Verb (Interaktion)</span>
                  <select
                    value={verbId}
                    onChange={(e) => setVerbId(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]/20"
                  >
                    <option value="">Bitte wählen…</option>
                    {verbs.map((verb) => (
                      <option key={verb.id} value={verb.id}>
                        {verb.label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={quickVerb}
                    onChange={(e) => setQuickVerb(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddQuickVerb();
                      }
                    }}
                    placeholder="Neues Verb schnell anlegen…"
                    className="min-h-[44px] flex-1 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E3A5F] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddQuickVerb}
                    className="min-h-[44px] whitespace-nowrap rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
                  >
                    Anlegen
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#52525B]">Ziel / Gegenstand (optional)</span>
                  <select
                    value={objectId}
                    onChange={(e) => setObjectId(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]/20"
                  >
                    <option value="">Kein Ziel</option>
                    {groupedEntities.map((group) =>
                      group.items.length > 0 ? (
                        <optgroup key={group.kind} label={ENTITY_LABELS[group.kind]}>
                          {group.items.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                        </optgroup>
                      ) : null,
                    )}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#52525B]">Schauplatz / Ort (optional)</span>
                  <select
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]/20"
                  >
                    <option value="">Kein Ort</option>
                    {places.map((place) => (
                      <option key={place.id} value={place.id}>
                        {place.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {availableExtras.length > 0 && (
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-[#52525B]">
                    Weitere beteiligte Elemente
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {availableExtras.map((item) => {
                      const active = extraIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleExtra(item.id)}
                          className={`min-h-[38px] rounded-lg border px-3 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                              : 'border-[#E4E4E7] bg-white text-[#3F3F46] hover:bg-[#F4F4F5]'
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#52525B]">Skript-Notiz / Szenenablauf</span>
              <textarea
                rows={3}
                value={scriptNote}
                onChange={(e) => setScriptNote(e.target.value)}
                placeholder="Was passiert genau in dieser Szene? Stimmung, Dialogidee, Konflikt…"
                className="w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2.5 text-sm leading-relaxed text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#1E3A5F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]/20"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#E4E4E7] bg-white px-5 py-3.5 pb-safe">
            {editingEvent ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(editingEvent.id);
                      onClose();
                    }}
                    className="min-h-[44px] whitespace-nowrap rounded-lg bg-[#991B1B] px-3.5 text-sm font-medium text-white hover:bg-[#7F1D1D]"
                  >
                    Endgültig löschen
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[44px] whitespace-nowrap px-2 text-sm text-[#52525B]"
                  >
                    Nein
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-sm font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-4 w-4" />
                  Löschen
                </button>
              )
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] whitespace-nowrap rounded-lg border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-[#3F3F46] hover:bg-[#F4F4F5]"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="min-h-[44px] whitespace-nowrap rounded-lg bg-[#1E3A5F] px-5 text-sm font-medium text-white transition-colors hover:bg-[#162C49] active:scale-[0.99]"
              >
                Speichern
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
