/** Data and search for the free skills library at /skills. */

/**
 * Each skill is a zip. There are about 13,000, so they are joined end to end into bundles of
 * about 170 KB, and the index says which bundle and which bytes hold each one. The bundles are
 * not in git. They live in the public Vercel Blob store "agile36-skills-library", and each is
 * named after its own contents, so a changed bundle gets a new name and is safe to cache.
 */
const SKILL_FILES_URL = 'https://ioaxuds7wwroewzq.public.blob.vercel-storage.com/packs';

export const SKILLS_INDEX_URL = '/skills/library/skills.json';

type SkillRow = [
  slug: string,
  title: string,
  line: string,
  category: string,
  hasExtras: 0 | 1 | boolean,
  searchWords: string,
  pack: number,
  start: number,
  length: number,
];
type CategoryRow = [key: string, label: string, count: number];
export type SkillsIndexFile = { cats: CategoryRow[]; packs: string[]; skills: SkillRow[] };

export type LibrarySkill = {
  slug: string;
  title: string;
  line: string;
  category: string;
  hasExtras: boolean;
  searchTitle: string;
  searchLine: string;
  searchExtra: string;
  /** 1 for the first skill in the file, falling to 0. The file is already in quality order. */
  rank: number;
  /** Where the zip is: bundle name, first byte, length. */
  pack: string;
  start: number;
  length: number;
};
export type SkillsIndex = { categories: CategoryRow[]; skills: LibrarySkill[] };

const STARTERS = [
  'meeting-notes', 'cover-letter', 'sprint-planning', 'cold-email', 'project-status-report',
  'lesson-plan', 'budget-builder', 'social-media-content-calendar', 'weekly-review-ritual',
  'prd-template', 'executive-summary', 'email-triage', 'presentation-structure',
  'stakeholder-update', 'job-description-writer', 'competitive-analysis',
  'sprint-retro-facilitator', 'gift-finder', 'okr-builder', 'moving-house-checklist',
];

const SIMILAR = new Map(Object.entries({
  cv: ['resume'],
  resume: ['cv'],
  powerpoint: ['slides', 'pptx', 'presentation'],
  slides: ['presentation', 'powerpoint', 'pptx'],
  presentation: ['slides', 'powerpoint'],
  excel: ['spreadsheet', 'xlsx'],
  spreadsheet: ['excel', 'xlsx'],
  word: ['docx'],
  retro: ['retrospective'],
  standup: ['daily scrum'],
  diet: ['meal', 'nutrition'],
  recipes: ['recipe', 'meal'],
  hacking: ['pentest', 'penetration', 'security', 'bounty'],
  hack: ['pentest', 'penetration', 'security'],
  coding: ['code', 'programming'],
  code: ['coding'],
  job: ['career', 'interview'],
  picture: ['image', 'photo'],
  pictures: ['image', 'photo'],
  photo: ['image'],
  email: ['inbox', 'gmail'],
  trip: ['travel', 'itinerary'],
  vacation: ['travel', 'itinerary'],
  taxes: ['tax'],
  teach: ['lesson', 'teaching'],
  money: ['budget', 'finance'],
  website: ['web', 'landing'],
}));

const FILLER = new Set(
  'a an and the to for of in on with my me i need help some how do make making write writing create creating'.split(' '),
);

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function parseSkillsIndex(file: SkillsIndexFile): SkillsIndex {
  return {
    categories: file.cats,
    skills: file.skills.map(([slug, title, line, category, hasExtras, extra, pack, start, length], i, all) => ({
      slug,
      title,
      line,
      category,
      hasExtras: Boolean(hasExtras),
      searchTitle: normalize(title),
      searchLine: normalize(line).replace(/[^\p{L}\p{N}+#]+/gu, ' '),
      searchExtra: extra,
      rank: 1 - i / all.length,
      pack: file.packs[pack],
      start,
      length,
    })),
  };
}

function wordScore(s: LibrarySkill, word: string): number {
  const stem = word.length > 4 ? word.replace(/(ing|es|s)$/, '') : word;
  if (` ${s.searchTitle} `.includes(` ${word} `)) return 10;
  if (` ${s.searchTitle}`.includes(` ${stem}`)) return 8;
  if (` ${s.searchLine}`.includes(` ${word}`)) return 4;
  if (` ${s.searchLine}`.includes(` ${stem}`)) return 3;
  if (` ${s.searchExtra}`.includes(` ${stem}`)) return 1.5;
  return 0;
}

export function findSkills(index: SkillsIndex, query: string, category: string): LibrarySkill[] {
  const pool = category ? index.skills.filter((s) => s.category === category) : index.skills;
  const typed = normalize(query).split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);

  if (!typed.length) {
    if (category) return pool;
    const bySlug = new Map(pool.map((s) => [s.slug, s]));
    const starters = STARTERS.flatMap((slug) => bySlug.get(slug) ?? []);
    const used = new Set(starters);
    return [...starters, ...pool.filter((s) => !used.has(s))];
  }

  const useful = typed.filter((w) => !FILLER.has(w));
  const words = useful.length ? useful : typed;
  const phrase = words.join(' ');
  const scored: { score: number; skill: LibrarySkill }[] = [];
  for (const skill of pool) {
    let score = 0;
    let missed = 0;
    for (const word of words) {
      const best = Math.max(
        wordScore(skill, word),
        // A related word the person also typed is already counted on its own.
        ...(SIMILAR.get(word) ?? []).filter((w) => !words.includes(w)).map((w) => wordScore(skill, w) * 0.75),
      );
      if (!best) missed++;
      score += best;
    }
    // Long searches may miss one word; short ones must match fully.
    if (missed && (words.length < 3 || missed > 1)) continue;
    if (skill.searchTitle.includes(phrase)) score += 12;
    if (skill.searchTitle === phrase) score += 14;
    scored.push({ score: score - missed * 6 + skill.rank * 4, skill });
  }
  return scored.sort((a, b) => b.score - a.score).map((x) => x.skill);
}

type ZipLocation = Pick<LibrarySkill, 'pack' | 'start' | 'length'>;

export async function readSkillZip({ pack, start, length }: ZipLocation): Promise<ArrayBuffer> {
  const res = await fetch(`${SKILL_FILES_URL}/${pack}.bin`);
  if (!res.ok) throw new Error(`Skill bundle returned ${res.status}`);
  const zip = (await res.arrayBuffer()).slice(start, start + length);
  if (zip.byteLength !== length || new DataView(zip).getUint32(0, true) !== 0x04034b50) {
    throw new Error('Skill bundle is incomplete');
  }
  return zip;
}

/** Reads a skill's instructions from its zip, where SKILL.md is always the first file. */
export async function readSkillText(skill: ZipLocation): Promise<string> {
  const buf = await readSkillZip(skill);
  const view = new DataView(buf);
  const start = 30 + view.getUint16(26, true) + view.getUint16(28, true);
  const part = new Blob([buf.slice(start, start + view.getUint32(18, true))]);
  const compressed = view.getUint16(8, true) !== 0;
  const text = compressed
    ? await new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
    : await part.text();
  return text.replace(/^---\n[\s\S]*?\n---\n+/, '').trim();
}

export const skillPrompt = (title: string, text: string) =>
  `Follow the instructions below for the rest of this chat. They describe a skill called "${title}". ` +
  `If you need anything from me to start, ask.\n\n${text}\n\n---\nWhat I need:\n`;
