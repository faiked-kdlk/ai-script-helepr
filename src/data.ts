import { BookProject, EntityKind, StoryEntity, StoryVerb, TimelineEvent } from './types';

const STORAGE_KEY = 'skriptfaden_project_v1';

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultProject(): BookProject {
  return {
    version: 1,
    title: 'Die Uhr des Lotsen',
    subtitle: 'Arbeitsskript · Entwurf 1',
    updatedAt: new Date().toISOString(),
    entities: [
      {
        id: 'p_klara',
        kind: 'person',
        name: 'Klara Brenner',
        note: 'Uhrmacherin aus Bremerhaven, kehrt nach zwölf Jahren zurück.',
      },
      {
        id: 'p_lind',
        kind: 'person',
        name: 'Hafenmeister Lind',
        note: 'Weiß mehr über den Sturm von 1998, als er zugibt.',
      },
      {
        id: 'p_tobias',
        kind: 'person',
        name: 'Tobias Kroll',
        note: 'Archivar im Zollhaus, früherer Schüler von Klaras Vater.',
      },
      {
        id: 'l_kai',
        kind: 'ort',
        name: 'Alter Kai',
        note: 'Nebelverhangen, Salzgeruch, nur noch zwei funktionierende Laternen.',
      },
      {
        id: 'l_zoll',
        kind: 'ort',
        name: 'Zollhaus-Archiv',
        note: 'Kellergewölbe mit feuchten Logbüchern und Messingregalen.',
      },
      {
        id: 'l_turm',
        kind: 'ort',
        name: 'Leuchtturm Süd',
        note: 'Seit zwei Jahren außer Betrieb, Schlüssel fehlt offiziell.',
      },
      {
        id: 'o_uhr',
        kind: 'objekt',
        name: 'Lotsenuhr',
        note: 'Steht auf 03:17 stehen geblieben; eingravierte Initialen im Deckel.',
      },
      {
        id: 'o_buch',
        kind: 'objekt',
        name: 'Logbuch 1998',
        note: 'Drei Seiten herausgetrennt, Randnotiz mit blauer Tinte.',
      },
      {
        id: 'o_schluessel',
        kind: 'objekt',
        name: 'Messingschlüssel',
        note: 'Passt zur eisernen Seitentür des Leuchtturms.',
      },
    ],
    verbs: [
      { id: 'v_betritt', label: 'betritt', note: 'Szene eröffnen oder Schauplatzwechsel' },
      { id: 'v_trifft', label: 'trifft', note: 'Direkte Begegnung oder Konfrontation' },
      { id: 'v_uebergibt', label: 'übergibt', note: 'Besitzwechsel eines Objekts' },
      { id: 'v_entdeckt', label: 'entdeckt', note: 'Hinweis oder Wahrheit wird sichtbar' },
      { id: 'v_versteckt', label: 'versteckt', note: 'Bewusstes Zurückhalten vor anderen' },
      { id: 'v_verliert', label: 'verliert', note: 'Unbeabsichtigter Verlust, erzeugt Druck' },
      { id: 'v_konfrontiert', label: 'konfrontiert', note: 'Offener Konflikt mit Risiko' },
      { id: 'v_schliesst_auf', label: 'schließt auf', note: 'Zugang zu einem neuen Ort' },
    ],
    events: [
      {
        id: 'ev_1',
        chapter: 'Kapitel 1',
        timeLabel: 'Tag 1 · 06:20',
        subjectId: 'p_klara',
        verbId: 'v_betritt',
        objectId: 'l_kai',
        locationId: 'l_kai',
        extraIds: ['o_uhr'],
        scriptNote: 'Klara kommt mit der ersten Fähre an. Sie hält die stehen gebliebene Lotsenuhr ihres Vaters in der Manteltasche.',
      },
      {
        id: 'ev_2',
        chapter: 'Kapitel 1',
        timeLabel: 'Tag 1 · 07:05',
        subjectId: 'p_lind',
        verbId: 'v_uebergibt',
        objectId: 'o_schluessel',
        locationId: 'l_kai',
        extraIds: ['p_klara'],
        scriptNote: 'Lind will das Thema 1998 abwiegeln, steckt Klara aber hastig den Messingschlüssel zu, als ein Streifenwagen vorbeifährt.',
      },
      {
        id: 'ev_3',
        chapter: 'Kapitel 2',
        timeLabel: 'Tag 1 · 14:30',
        subjectId: 'p_klara',
        verbId: 'v_entdeckt',
        objectId: 'o_buch',
        locationId: 'l_zoll',
        extraIds: ['p_tobias'],
        scriptNote: 'Im hintersten Regal findet Klara das Logbuch 1998. Tobias behauptet zunächst, es sei beim Hochwasser verbrannt.',
      },
      {
        id: 'ev_4',
        chapter: 'Kapitel 2',
        timeLabel: 'Tag 1 · 16:10',
        subjectId: 'p_tobias',
        verbId: 'v_konfrontiert',
        objectId: 'p_klara',
        locationId: 'l_zoll',
        extraIds: ['o_buch'],
        scriptNote: 'Tobias warnt Klara: Die fehlenden Seiten wurden nicht von ihrem Vater entfernt, sondern erst in der letzten Woche.',
      },
      {
        id: 'ev_5',
        chapter: 'Kapitel 3',
        timeLabel: 'Tag 2 · 03:10',
        subjectId: 'p_klara',
        verbId: 'v_schliesst_auf',
        objectId: 'l_turm',
        locationId: 'l_turm',
        extraIds: ['o_schluessel', 'o_uhr'],
        scriptNote: 'Kurz vor 03:17 betritt Klara den dunklen Turm. Im Lampenraum liegt exakt dieselbe Tintenfarbe wie im Logbuch.',
      },
    ],
  };
}

export function createEmptyProject(): BookProject {
  return {
    version: 1,
    title: 'Neues Buchprojekt',
    subtitle: 'Arbeitsskript',
    updatedAt: new Date().toISOString(),
    entities: [],
    verbs: [
      { id: createId('v'), label: 'trifft', note: 'Begegnung' },
      { id: createId('v'), label: 'übergibt', note: 'Übergabe' },
      { id: createId('v'), label: 'entdeckt', note: 'Hinweis gefunden' },
      { id: createId('v'), label: 'betritt', note: 'Ort betreten' },
    ],
    events: [],
  };
}

export function loadProject(): BookProject {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProject();
    const parsed = JSON.parse(raw) as unknown;
    return validateProject(parsed) ?? createDefaultProject();
  } catch {
    return createDefaultProject();
  }
}

export function saveProject(project: BookProject): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  } catch {
    // Storage quota or restricted mode; app keeps working in memory.
  }
}

function isEntityKind(val: unknown): val is EntityKind {
  return val === 'person' || val === 'ort' || val === 'objekt';
}

export function validateProject(data: unknown): BookProject | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  if (typeof obj.title !== 'string') return null;
  if (!Array.isArray(obj.entities) || !Array.isArray(obj.verbs) || !Array.isArray(obj.events)) {
    return null;
  }

  const entities: StoryEntity[] = [];
  for (const item of obj.entities) {
    if (!item || typeof item !== 'object') return null;
    const e = item as Record<string, unknown>;
    if (typeof e.id !== 'string' || !isEntityKind(e.kind) || typeof e.name !== 'string') {
      return null;
    }
    entities.push({
      id: e.id,
      kind: e.kind,
      name: e.name,
      note: typeof e.note === 'string' ? e.note : '',
    });
  }

  const verbs: StoryVerb[] = [];
  for (const item of obj.verbs) {
    if (!item || typeof item !== 'object') return null;
    const v = item as Record<string, unknown>;
    if (typeof v.id !== 'string' || typeof v.label !== 'string') {
      return null;
    }
    verbs.push({
      id: v.id,
      label: v.label,
      note: typeof v.note === 'string' ? v.note : '',
    });
  }

  const events: TimelineEvent[] = [];
  for (const item of obj.events) {
    if (!item || typeof item !== 'object') return null;
    const ev = item as Record<string, unknown>;
    if (typeof ev.id !== 'string') return null;
    events.push({
      id: ev.id,
      chapter: typeof ev.chapter === 'string' ? ev.chapter : 'Kapitel 1',
      timeLabel: typeof ev.timeLabel === 'string' ? ev.timeLabel : '',
      subjectId: typeof ev.subjectId === 'string' ? ev.subjectId : '',
      verbId: typeof ev.verbId === 'string' ? ev.verbId : '',
      objectId: typeof ev.objectId === 'string' ? ev.objectId : '',
      locationId: typeof ev.locationId === 'string' ? ev.locationId : '',
      extraIds: Array.isArray(ev.extraIds) ? ev.extraIds.filter((x): x is string => typeof x === 'string') : [],
      scriptNote: typeof ev.scriptNote === 'string' ? ev.scriptNote : '',
    });
  }

  return {
    version: typeof obj.version === 'number' ? obj.version : 1,
    title: obj.title.trim() || 'Buchprojekt',
    subtitle: typeof obj.subtitle === 'string' ? obj.subtitle : '',
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    entities,
    verbs,
    events,
  };
}

export function slugifyFilename(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'buch-timeline';
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
