/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Download,
  ListOrdered,
  Pencil,
  Plus,
  Users,
  MessageSquareText,
  X,
} from 'lucide-react';
import {
  ActiveTab,
  BookProject,
  StoryEntity,
  StoryVerb,
  TimelineEvent,
} from './types';
import {
  createDefaultProject,
  createEmptyProject,
  downloadFile,
  loadProject,
  saveProject,
  slugifyFilename,
  validateProject,
} from './data';
import { EventSheet } from './components/EventSheet';
import { EntitiesView } from './components/EntitiesView';
import { VerbsView } from './components/VerbsView';
import { ScriptView } from './components/ScriptView';

export default function App() {
  const [project, setProject] = useState<BookProject>(() => loadProject());
  const [activeTab, setActiveTab] = useState<ActiveTab>('timeline');
  const [entityFilter, setEntityFilter] = useState('');
  const [chapterFilter, setChapterFilter] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveProject(project);
  }, [project]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const touch = (next: BookProject): BookProject => ({
    ...next,
    updatedAt: new Date().toISOString(),
  });

  const getEntity = (id: string) => project.entities.find((e) => e.id === id);
  const getVerb = (id: string) => project.verbs.find((v) => v.id === id);

  const chapterOptions = useMemo(() => {
    const seen: string[] = [];
    for (const ev of project.events) {
      const ch = ev.chapter.trim() || 'Ohne Kapitel';
      if (!seen.includes(ch)) seen.push(ch);
    }
    return seen;
  }, [project.events]);

  const filteredEvents = useMemo(() => {
    return project.events
      .map((event, index) => ({ event, index }))
      .filter(({ event }) => {
        if (chapterFilter && (event.chapter.trim() || 'Ohne Kapitel') !== chapterFilter) {
          return false;
        }
        if (entityFilter) {
          const matches =
            event.subjectId === entityFilter ||
            event.objectId === entityFilter ||
            event.locationId === entityFilter ||
            event.extraIds.includes(entityFilter);
          if (!matches) return false;
        }
        return true;
      });
  }, [project.events, chapterFilter, entityFilter]);

  const lastChapter =
    project.events[project.events.length - 1]?.chapter || 'Kapitel 1';

  const handleSaveEvent = (ev: TimelineEvent) => {
    setProject((prev) => {
      const exists = prev.events.some((item) => item.id === ev.id);
      const events = exists
        ? prev.events.map((item) => (item.id === ev.id ? ev : item))
        : [...prev.events, ev];
      return touch({ ...prev, events });
    });
    setToast(editingEvent ? 'Szene aktualisiert' : 'Interaktion gespeichert');
  };

  const handleDeleteEvent = (id: string) => {
    setProject((prev) =>
      touch({ ...prev, events: prev.events.filter((ev) => ev.id !== id) }),
    );
    setToast('Szene gelöscht');
  };

  const handleMoveEvent = (index: number, delta: -1 | 1) => {
    setProject((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.events.length) return prev;
      const next = [...prev.events];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return touch({ ...prev, events: next });
    });
  };

  const handleAddEntity = (entity: StoryEntity) => {
    setProject((prev) => touch({ ...prev, entities: [...prev.entities, entity] }));
    setToast(`${entity.name} angelegt`);
  };

  const handleUpdateEntity = (entity: StoryEntity) => {
    setProject((prev) =>
      touch({
        ...prev,
        entities: prev.entities.map((e) => (e.id === entity.id ? entity : e)),
      }),
    );
  };

  const handleDeleteEntity = (id: string) => {
    setProject((prev) =>
      touch({
        ...prev,
        entities: prev.entities.filter((e) => e.id !== id),
        events: prev.events.map((ev) => ({
          ...ev,
          subjectId: ev.subjectId === id ? '' : ev.subjectId,
          objectId: ev.objectId === id ? '' : ev.objectId,
          locationId: ev.locationId === id ? '' : ev.locationId,
          extraIds: ev.extraIds.filter((x) => x !== id),
        })),
      }),
    );
    if (entityFilter === id) setEntityFilter('');
  };

  const handleAddVerb = (verb: StoryVerb) => {
    setProject((prev) => touch({ ...prev, verbs: [...prev.verbs, verb] }));
    setToast(`Verb „${verb.label}“ angelegt`);
  };

  const handleUpdateVerb = (verb: StoryVerb) => {
    setProject((prev) =>
      touch({
        ...prev,
        verbs: prev.verbs.map((v) => (v.id === verb.id ? verb : v)),
      }),
    );
  };

  const handleDeleteVerb = (id: string) => {
    setProject((prev) =>
      touch({
        ...prev,
        verbs: prev.verbs.filter((v) => v.id !== id),
        events: prev.events.map((ev) =>
          ev.verbId === id ? { ...ev, verbId: '' } : ev,
        ),
      }),
    );
  };

  const handleExportJson = () => {
    const filename = `${slugifyFilename(project.title)}-timeline.json`;
    downloadFile(JSON.stringify(project, null, 2), filename, 'application/json;charset=utf-8');
    setToast(`Exportiert: ${filename}`);
  };

  const handleImportJson = (raw: string): string | null => {
    try {
      const parsed = JSON.parse(raw) as unknown;
      const valid = validateProject(parsed);
      if (!valid) {
        return 'Ungültiges Format. Bitte eine exportierte Skriptfaden-JSON-Datei wählen.';
      }
      setProject(valid);
      setChapterFilter('');
      setEntityFilter('');
      setToast('Projekt importiert');
      return null;
    } catch {
      return 'Die JSON-Datei ist beschädigt oder nicht lesbar.';
    }
  };

  const handleDownloadStandaloneHtml = async () => {
    try {
      const res = await fetch('/buch-timeline.html');
      if (!res.ok) throw new Error('Datei nicht gefunden');
      const html = await res.text();
      downloadFile(html, `${slugifyFilename(project.title)}-skriptfaden.html`, 'text/html;charset=utf-8');
      setToast('HTML-Datei heruntergeladen');
    } catch {
      setToast('HTML-Datei konnte nicht geladen werden.');
    }
  };

  const openNewEvent = () => {
    setEditingEvent(null);
    setSheetOpen(true);
  };

  const openEditEvent = (ev: TimelineEvent) => {
    setEditingEvent(ev);
    setSheetOpen(true);
  };

  const navItems: { id: ActiveTab; label: string; icon: typeof ListOrdered }[] = [
    { id: 'timeline', label: 'Timeline', icon: ListOrdered },
    { id: 'elemente', label: 'Elemente', icon: Users },
    { id: 'verben', label: 'Verben', icon: MessageSquareText },
    { id: 'skript', label: 'Skript', icon: BookOpen },
  ];

  const countPersons = project.entities.filter((e) => e.kind === 'person').length;
  const countPlaces = project.entities.filter((e) => e.kind === 'ort').length;
  const countObjects = project.entities.filter((e) => e.kind === 'objekt').length;

  return (
    <div className="min-h-dvh bg-[#F7F7F5] text-[#18181B]">
      <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-[#F7F7F5]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('timeline');
            }}
            className="shrink-0 whitespace-nowrap font-serif text-lg font-semibold tracking-tight text-[#18181B]"
          >
            Skriptfaden
          </a>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Hauptnavigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 whitespace-nowrap border-b-2 py-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
                  activeTab === item.id
                    ? 'border-[#1E3A5F] text-[#18181B]'
                    : 'border-transparent text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleExportJson}
            className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1E3A5F] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#162C49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
          >
            <Download className="h-3.5 w-3.5" />
            JSON-Export
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 md:pb-14 md:pt-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs text-[#52525B]">
              {project.subtitle || 'Buchprojekt'} ·{' '}
              <span className="tabular-nums">{project.events.length} Szenen</span>
            </p>
            <h1 className="mt-1 truncate font-serif text-2xl font-semibold tracking-tight text-[#18181B] sm:text-3xl">
              {project.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={openNewEvent}
            className="flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#1E3A5F] px-4 text-sm font-medium text-white transition-colors hover:bg-[#162C49] active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            Neue Interaktion
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
          <div className="min-w-0">
            {activeTab === 'timeline' && (
              <div className="space-y-4">
                {(chapterOptions.length > 0 || project.entities.length > 0) && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <select
                      value={chapterFilter}
                      onChange={(e) => setChapterFilter(e.target.value)}
                      aria-label="Nach Kapitel filtern"
                      className="min-h-[44px] rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none"
                    >
                      <option value="">Alle Kapitel ({chapterOptions.length})</option>
                      {chapterOptions.map((ch) => (
                        <option key={ch} value={ch}>
                          {ch}
                        </option>
                      ))}
                    </select>

                    <select
                      value={entityFilter}
                      onChange={(e) => setEntityFilter(e.target.value)}
                      aria-label="Nach Element filtern"
                      className="min-h-[44px] rounded-xl border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none"
                    >
                      <option value="">Alle Personen, Orte & Objekte</option>
                      {project.entities.map((ent) => (
                        <option key={ent.id} value={ent.id}>
                          {ent.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {(chapterFilter || entityFilter) && (
                  <div className="flex items-center justify-between text-xs text-[#52525B]">
                    <span className="tabular-nums">
                      {filteredEvents.length} von {project.events.length} Szenen angezeigt
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setChapterFilter('');
                        setEntityFilter('');
                      }}
                      className="flex min-h-[36px] items-center gap-1 text-[#1E3A5F] hover:underline"
                    >
                      <X className="h-3.5 w-3.5" />
                      Filter zurücksetzen
                    </button>
                  </div>
                )}

                {filteredEvents.length === 0 ? (
                  <div className="rounded-2xl border border-[#E4E4E7] bg-white px-6 py-12 text-center">
                    <p className="font-serif text-lg text-[#27272A]">
                      {project.events.length === 0
                        ? 'Deine Timeline ist noch leer.'
                        : 'Keine Szene passt zu diesem Filter.'}
                    </p>
                    <p className="mt-1.5 text-sm text-[#52525B]">
                      {project.events.length === 0
                        ? 'Lege deine erste Interaktion zwischen Person, Ort, Objekt und eigenem Verb an.'
                        : 'Setze den Filter zurück, um alle Szenen zu sehen.'}
                    </p>
                    <button
                      type="button"
                      onClick={
                        project.events.length === 0
                          ? openNewEvent
                          : () => {
                              setChapterFilter('');
                              setEntityFilter('');
                            }
                      }
                      className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 text-sm font-medium text-white hover:bg-[#162C49]"
                    >
                      {project.events.length === 0 ? (
                        <>
                          <Plus className="h-4 w-4" />
                          Erste Szene anlegen
                        </>
                      ) : (
                        'Alle Szenen zeigen'
                      )}
                    </button>
                  </div>
                ) : (
                  <ol className="space-y-3">
                    {filteredEvents.map(({ event, index }) => {
                      const subj = getEntity(event.subjectId);
                      const verb = getVerb(event.verbId);
                      const obj = getEntity(event.objectId);
                      const loc = getEntity(event.locationId);
                      const extras = event.extraIds
                        .map((id) => getEntity(id)?.name)
                        .filter((x): x is string => Boolean(x));

                      const isFiltered = Boolean(chapterFilter || entityFilter);

                      return (
                        <li
                          key={event.id}
                          className="rounded-2xl border border-[#E4E4E7] bg-white p-4 transition-colors hover:border-[#D4D4D8] sm:p-5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#52525B]">
                              <span className="font-mono font-medium tabular-nums text-[#1E3A5F]">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#27272A]">
                                {event.chapter || 'Ohne Kapitel'}
                              </span>
                              {event.timeLabel && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">{event.timeLabel}</span>
                                </>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center -mr-2 -mt-2">
                              {!isFiltered && (
                                <>
                                  <button
                                    type="button"
                                    disabled={index === 0}
                                    onClick={() => handleMoveEvent(index, -1)}
                                    aria-label="Nach oben verschieben"
                                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B] disabled:opacity-30"
                                  >
                                    <ArrowUp className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={index === project.events.length - 1}
                                    onClick={() => handleMoveEvent(index, 1)}
                                    aria-label="Nach unten verschieben"
                                    className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B] disabled:opacity-30"
                                  >
                                    <ArrowDown className="h-4 w-4" />
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => openEditEvent(event)}
                                aria-label="Szene bearbeiten"
                                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => openEditEvent(event)}
                            className="mt-2 block w-full text-left focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
                          >
                            <p className="font-serif text-[1.0625rem] leading-snug text-[#18181B]">
                              <span className="font-semibold text-[#1E3A5F]">
                                {subj?.name || 'Ohne Akteur'}
                              </span>{' '}
                              <em className="text-[#5A3B5D]">
                                {verb?.label || 'interagiert mit'}
                              </em>
                              {obj && (
                                <>
                                  {' '}
                                  <span className="font-semibold text-[#18181B]">
                                    {obj.name}
                                  </span>
                                </>
                              )}
                            </p>

                            {(loc || extras.length > 0) && (
                              <p className="mt-1.5 text-xs text-[#52525B]">
                                {loc ? `Ort: ${loc.name}` : ''}
                                {loc && extras.length > 0 ? ' · ' : ''}
                                {extras.length > 0 ? `Außerdem: ${extras.join(', ')}` : ''}
                              </p>
                            )}

                            {event.scriptNote && (
                              <p className="mt-2.5 max-w-[68ch] text-sm leading-relaxed text-[#3F3F46]">
                                {event.scriptNote}
                              </p>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            )}

            {activeTab === 'elemente' && (
              <EntitiesView
                entities={project.entities}
                events={project.events}
                onAdd={handleAddEntity}
                onUpdate={handleUpdateEntity}
                onDelete={handleDeleteEntity}
                onFilterByEntity={(id) => {
                  setEntityFilter(id);
                  setChapterFilter('');
                  setActiveTab('timeline');
                }}
              />
            )}

            {activeTab === 'verben' && (
              <VerbsView
                verbs={project.verbs}
                events={project.events}
                onAdd={handleAddVerb}
                onUpdate={handleUpdateVerb}
                onDelete={handleDeleteVerb}
              />
            )}

            {activeTab === 'skript' && (
              <ScriptView
                project={project}
                onUpdateMeta={(title, subtitle) =>
                  setProject((prev) => touch({ ...prev, title, subtitle }))
                }
                onEditEvent={openEditEvent}
                onExportJson={handleExportJson}
                onImportJson={handleImportJson}
                onDownloadStandaloneHtml={handleDownloadStandaloneHtml}
                onLoadEmpty={() => {
                  setProject(createEmptyProject());
                  setChapterFilter('');
                  setEntityFilter('');
                }}
                onLoadSample={() => {
                  setProject(createDefaultProject());
                  setChapterFilter('');
                  setEntityFilter('');
                }}
              />
            )}
          </div>

          <aside className="hidden space-y-4 lg:sticky lg:top-22 lg:block">
            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
              <h2 className="font-serif text-base font-semibold text-[#18181B]">
                Projektübersicht
              </h2>
              <dl className="mt-3 divide-y divide-[#F4F4F5] text-sm">
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#52525B]">Szenen</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#18181B]">
                    {project.events.length}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#52525B]">Personen</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#1E3A5F]">
                    {countPersons}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#52525B]">Orte</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#2F5243]">
                    {countPlaces}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#52525B]">Objekte</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#6B4423]">
                    {countObjects}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-[#52525B]">Eigene Verben</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#5A3B5D]">
                    {project.verbs.length}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 space-y-2 border-t border-[#E4E4E7] pt-4">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#1E3A5F] px-3 text-sm font-medium text-white hover:bg-[#162C49]"
                >
                  <Download className="h-4 w-4" />
                  Als JSON sichern
                </button>
                <button
                  type="button"
                  onClick={handleDownloadStandaloneHtml}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm font-medium text-[#18181B] hover:bg-[#F4F4F5]"
                >
                  Einzelne HTML-Datei
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 text-sm leading-relaxed text-[#52525B]">
              <p className="font-medium text-[#18181B]">Lokal gespeichert</p>
              <p className="mt-1">
                Alle Änderungen landen automatisch im Browser-Speicher. Über den JSON-Export
                überträgst du dein Skript jederzeit zwischen Smartphone und Rechner.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E4E4E7] bg-white/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
                  active ? 'text-[#1E3A5F]' : 'text-[#52525B]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.75} />
                <span className="text-[11px] font-medium leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#18181B] px-4 py-2.5 text-sm font-medium text-white shadow-lg md:bottom-6"
        >
          {toast}
        </div>
      )}

      <EventSheet
        open={sheetOpen}
        editingEvent={editingEvent}
        entities={project.entities}
        verbs={project.verbs}
        suggestedChapter={lastChapter}
        onClose={() => setSheetOpen(false)}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
        onQuickAddEntity={handleAddEntity}
        onQuickAddVerb={handleAddVerb}
      />
    </div>
  );
}
