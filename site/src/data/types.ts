/** Delivery status used everywhere: never a percentage. */
export type Status = 'done' | 'learning' | 'planned';

export const STATUS_LABEL: Record<Status, string> = {
  done: 'In use',
  learning: 'Learning',
  planned: 'Planned',
};

export type ChapterId =
  | 'awakening'
  | 'captain'
  | 'arsenal'
  | 'missions'
  | 'engine'
  | 'logbook'
  | 'horizon'
  | 'voyage';

export interface Chapter {
  id: ChapterId;
  n: string;
  title: string;
  short: string;
  jp: string;
}

export interface Skill {
  id: string;
  name: string;
  group: SkillGroupId;
  status: Status;
  /** what it is used for, in plain words */
  note: string;
  /** ids of related skills, drawn as constellation links */
  links: string[];
  /** project ids this skill appears in */
  projects: string[];
}

export type SkillGroupId = 'programming' | 'ml' | 'backend' | 'tools' | 'automation';

export interface SkillGroup {
  id: SkillGroupId;
  label: string;
  jp: string;
  color: string;
}

export type ImplStatus = 'built' | 'in-progress' | 'planned';

export interface Project {
  id: string;
  name: string;
  tagline: string;
  kind: string;
  status: ImplStatus;
  statusNote: string;
  stack: string[];
  points: string[];
  repo?: string;
  art?: string;
}

export interface PipelineStage {
  id: string;
  title: string;
  jp: string;
  status: ImplStatus;
  description: string;
  input: string;
  processing: string;
  output: string;
  tech: string[];
}

export interface TimelineEntry {
  when: string;
  title: string;
  detail: string;
  color: string;
}

export interface RoadmapTopic {
  id: string;
  title: string;
  status: Status;
  detail: string;
  items: string[];
}
