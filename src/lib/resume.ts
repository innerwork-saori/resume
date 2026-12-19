import { load as loadYaml } from 'js-yaml';

export interface Contact { label: string; href?: string }
export interface Experience {
  id: string;
  title: string;
  company: string;
  period: string;
  bullets?: string[];
}
export interface SkillGroup { label: string; items: string }
export interface Resume {
  profile: { name: string; title: string; photo?: string; contacts: Contact[] };
  summary: string;
  skills?: SkillGroup[];
  experience: Experience[];
  education: { degree: string; school: string; period: string }[];
  languages: string[];
  labels: { summary: string; skills?: string; experience: string; education: string; languages: string };
}
export interface Variant {
  slug: string;
  lang: string;
  pageTitle: string;
  description?: string;
  noindex?: boolean;
  title?: string;
  summary?: string;
  /** 這個版本的技術能力區塊（不寫就沿用主資料；主資料也沒有就不顯示） */
  skills?: SkillGroup[];
  page2StartsAt?: string;
  /** 這個版本不顯示的經歷 id */
  hide?: string[];
  /** 這個版本改寫某段經歷的條目，例如 { iisi: { bullets: [...] } } */
  experienceOverrides?: Record<string, Partial<Experience>>;
}

const baseFiles = import.meta.glob('../data/resume.*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const variantFiles = import.meta.glob('../data/variants/*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function loadBase(lang: string): Resume {
  const raw = baseFiles[`../data/resume.${lang}.yaml`];
  if (!raw) throw new Error(`找不到 src/data/resume.${lang}.yaml`);
  return loadYaml(raw) as Resume;
}

export function getVariants(): Variant[] {
  return Object.values(variantFiles).map((raw) => loadYaml(raw) as Variant);
}

/** 主資料 + 版本差異 → 這一頁實際要顯示的履歷，並切成第 1 頁與第 2 頁的經歷 */
export function buildResume(variant: Variant) {
  const base = loadBase(variant.lang);
  const hidden = new Set(variant.hide ?? []);
  const experience = base.experience
    .filter((e) => !hidden.has(e.id))
    .map((e) => ({ ...e, ...(variant.experienceOverrides?.[e.id] ?? {}) }));

  const splitAt = variant.page2StartsAt
    ? experience.findIndex((e) => e.id === variant.page2StartsAt)
    : -1;
  const page1 = splitAt >= 0 ? experience.slice(0, splitAt) : experience;
  const page2 = splitAt >= 0 ? experience.slice(splitAt) : [];

  return {
    ...base,
    profile: { ...base.profile, title: variant.title ?? base.profile.title },
    summary: variant.summary ?? base.summary,
    skills: variant.skills ?? base.skills ?? [],
    page1,
    page2,
  };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 支援 **粗體** 的簡單行內標記 */
export const inline = (s: string) => escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
