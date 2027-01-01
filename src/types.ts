export type EntityKind = 'person' | 'ort' | 'objekt';

export interface StoryEntity {
  id: string;
  kind: EntityKind;
  name: string;
  note: string;
}

export interface StoryVerb {
  id: string;
  label: string;
  note: string;
}

export interface TimelineEvent {
  id: string;
  chapter: string;
  timeLabel: string;
  subjectId: string;
  verbId: string;
  objectId: string;
  locationId: string;
  extraIds: string[];
  scriptNote: string;
}

export interface BookProject {
  version: number;
  title: string;
  subtitle: string;
  updatedAt: string;
  entities: StoryEntity[];
  verbs: StoryVerb[];
  events: TimelineEvent[];
}

export type ActiveTab = 'timeline' | 'elemente' | 'verben' | 'skript';

export const ENTITY_LABELS: Record<EntityKind, string> = {
  person: 'Person',
  ort: 'Ort',
  objekt: 'Objekt',
};

export const ENTITY_PLURALS: Record<EntityKind, string> = {
  person: 'Personen',
  ort: 'Orte',
  objekt: 'Objekte',
};

export const ENTITY_TEXT_COLORS: Record<EntityKind, string> = {
  person: 'text-[#1E3A5F]',
  ort: 'text-[#2F5243]',
  objekt: 'text-[#6B4423]',
};
