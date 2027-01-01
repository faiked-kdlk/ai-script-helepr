import { useRef, useState } from 'react';
import { Download, FileCode, RotateCcw, Upload } from 'lucide-react';
import { BookProject, TimelineEvent } from '../types';

interface ScriptViewProps {
  project: BookProject;
  onUpdateMeta: (title: string, subtitle: string) => void;
  onEditEvent: (event: TimelineEvent) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => string | null;
  onDownloadStandaloneHtml: () => void;
  onLoadEmpty: () => void;
  onLoadSample: () => void;
}

export function ScriptView({
  project,
  onUpdateMeta,
  onEditEvent,
  onExportJson,
  onImportJson,
  onDownloadStandaloneHtml,
  onLoadEmpty,
  onLoadSample,
}: ScriptViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState<'empty' | 'sample' | null>(null);

  const entityName = (id: string) => project.entities.find((e) => e.id === id)?.name ?? '';
  const verbLabel = (id: string) => project.verbs.find((v) => v.id === id)?.label ?? '';

  const chapters: { name: string; items: { event: TimelineEvent; index: number }[] }[] = [];
  project.events.forEach((event, index) => {
    const ch = event.chapter.trim() || 'Ohne Kapitel';
    const existing = chapters.find((c) => c.name === ch);
    if (existing) {
      existing.items.push({ event, index });
    } else {
      chapters.push({ name: ch, items: [{ event, index }] });
    }
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const err = onImportJson(text);
      if (err) {
        setFeedback({ kind: 'err', text: err });
      } else {
        setFeedback({ kind: 'ok', text: 'JSON-Projekt erfolgreich importiert.' });
      }
    } catch {
      setFeedback({ kind: 'err', text: 'Die Datei konnte nicht gelesen werden.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E4E4E7] bg-white p-4 sm:p-5">
        <h2 className="mb-3 font-serif text-lg font-semibold tracking-tight text-[#18181B]">
          Buchprojekt & Export
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#52525B]">Buchtitel</span>
            <input
              type="text"
              value={project.title}
              onChange={(e) => onUpdateMeta(e.target.value, project.subtitle)}
              className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#52525B]">Untertitel / Fassung</span>
            <input
              type="text"
              value={project.subtitle}
              onChange={(e) => onUpdateMeta(project.title, e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#1E3A5F] px-4 text-sm font-medium text-white transition-colors hover:bg-[#162C49]"
          >
            <Download className="h-4 w-4" />
            JSON herunterladen
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
          >
            <Upload className="h-4 w-4" />
            JSON importieren
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={onDownloadStandaloneHtml}
            className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
          >
            <FileCode className="h-4 w-4" />
            Einzelne HTML-Datei
          </button>
        </div>

        {feedback && (
          <p
            className={`mt-3 text-sm ${
              feedback.kind === 'err' ? 'text-[#991B1B]' : 'text-[#2F5243]'
            }`}
          >
            {feedback.text}
          </p>
        )}

        <div className="mt-5 border-t border-[#E4E4E7] pt-4">
          {confirmReset ? (
            <div className="flex flex-wrap items-center gap-2 text-sm text-[#3F3F46]">
              <span>
                {confirmReset === 'empty'
                  ? 'Alle aktuellen Einträge löschen und leer starten?'
                  : 'Aktuellen Stand durch das Beispielbuch ersetzen?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (confirmReset === 'empty') onLoadEmpty();
                  else onLoadSample();
                  setConfirmReset(null);
                  setFeedback({
                    kind: 'ok',
                    text:
                      confirmReset === 'empty'
                        ? 'Neues leeres Projekt angelegt.'
                        : 'Beispielprojekt wiederhergestellt.',
                  });
                }}
                className="min-h-[40px] rounded-lg bg-[#991B1B] px-3.5 text-xs font-medium text-white"
              >
                Bestätigen
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(null)}
                className="min-h-[40px] px-2 text-xs text-[#52525B]"
              >
                Abbrechen
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#52525B]">
              <button
                type="button"
                onClick={() => setConfirmReset('empty')}
                className="flex min-h-[36px] items-center gap-1.5 hover:text-[#18181B] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Leeres Buch starten
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset('sample')}
                className="min-h-[36px] hover:text-[#18181B] hover:underline"
              >
                Beispiel laden
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-7">
        <header className="mb-6 border-b border-[#E4E4E7] pb-4">
          <p className="text-xs text-[#52525B]">
            {project.subtitle || 'Grobskript'} ·{' '}
            <span className="tabular-nums">
              {project.events.length} {project.events.length === 1 ? 'Szene' : 'Szenen'}
            </span>
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#18181B]">
            {project.title}
          </h2>
        </header>

        {chapters.length === 0 ? (
          <p className="py-8 text-center font-serif text-base text-[#52525B]">
            Noch keine Szenen in der Timeline hinterlegt.
          </p>
        ) : (
          <div className="space-y-8">
            {chapters.map((chapter) => (
              <div key={chapter.name}>
                <h3 className="mb-3 font-serif text-lg font-semibold text-[#1E3A5F]">
                  {chapter.name}
                </h3>
                <div className="space-y-4">
                  {chapter.items.map(({ event, index }) => {
                    const subj = entityName(event.subjectId);
                    const verb = verbLabel(event.verbId);
                    const obj = entityName(event.objectId);
                    const loc = entityName(event.locationId);
                    const extras = event.extraIds.map(entityName).filter(Boolean);

                    return (
                      <article
                        key={event.id}
                        className="border-b border-[#F4F4F5] pb-4 last:border-b-0 last:pb-0"
                      >
                        <button
                          type="button"
                          onClick={() => onEditEvent(event)}
                          className="group w-full text-left focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
                        >
                          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-[#52525B]">
                            <span className="font-mono tabular-nums text-[#71717A]">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            {event.timeLabel && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{event.timeLabel}</span>
                              </>
                            )}
                            {loc && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{loc}</span>
                              </>
                            )}
                          </div>
                          <p className="font-serif text-base leading-relaxed text-[#18181B] group-hover:text-[#1E3A5F]">
                            {subj && <strong className="font-semibold">{subj}</strong>}{' '}
                            {verb && <em className="text-[#5A3B5D]">{verb}</em>}{' '}
                            {obj && <strong className="font-semibold">{obj}</strong>}
                            {extras.length > 0 && (
                              <span className="text-sm text-[#52525B]">
                                {' '}
                                ({extras.join(', ')})
                              </span>
                            )}
                          </p>
                          {event.scriptNote && (
                            <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-[#3F3F46]">
                              {event.scriptNote}
                            </p>
                          )}
                        </button>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
