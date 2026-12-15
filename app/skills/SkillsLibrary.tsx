'use client';

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  findSkills,
  parseSkillsIndex,
  readSkillText,
  readSkillZip,
  SKILLS_INDEX_URL,
  skillPrompt,
  type LibrarySkill,
  type SkillsIndex,
  type SkillsIndexFile,
} from '@/app/lib/skills-library';

const PAGE_SIZE = 30;
const EXAMPLES = ['meeting notes', 'sprint planning', 'cold email', 'lesson plan', 'budget', 'slides'];
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]';
const BTN = `inline-flex min-h-11 flex-1 items-center justify-center rounded-lg px-4 text-sm font-semibold transition sm:min-h-10 sm:flex-none ${FOCUS}`;
const BTN_PLAIN = `${BTN} border border-[#111111]/20 bg-white text-[#111111] hover:bg-[#111111]/[0.04]`;
const BTN_DARK = `${BTN} bg-[#111111] text-white hover:bg-[#000000]`;

async function copySkill(skill: LibrarySkill): Promise<void> {
  const prompt = readSkillText(skill).then((text) => skillPrompt(skill.title, text));
  // Safari only allows a clipboard write that starts inside the click, so hand it a pending item.
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    try {
      const blob = prompt.then((t) => new Blob([t], { type: 'text/plain' }));
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
      return;
    } catch {
      // Older browsers reject a pending item, so try plain text next.
    }
  }
  await navigator.clipboard.writeText(await prompt);
}

async function downloadSkill(skill: LibrarySkill): Promise<void> {
  const url = URL.createObjectURL(new Blob([await readSkillZip(skill)], { type: 'application/zip' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${skill.slug}.zip`;
  document.body.append(link);
  link.click();
  link.remove();
  // Give the browser time to start saving before the data is released.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function SkillActions({ skill, notify }: { skill: LibrarySkill; notify: (message: string) => void }) {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await copySkill(skill);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      notify(
        skill.hasExtras
          ? 'Copied. Paste it into a new chat. This skill also has extra files, so Download gives you more.'
          : 'Copied. Paste it into a new chat, then say what you need.',
      );
    } catch {
      notify("That didn't copy. Use Download instead.");
    }
  };
  const onDownload = async () => {
    try {
      await downloadSkill(skill);
      notify('Downloaded. Keep the file zipped, then upload it to Claude. The steps are at the bottom of this page.');
    } catch {
      notify("That didn't download. Check your connection and try again.");
    }
  };
  return (
    <div className="flex w-full gap-2 sm:w-auto">
      <button type="button" onClick={onCopy} aria-label={`Copy ${skill.title}`} className={BTN_PLAIN}>
        {copied ? 'Copied' : 'Copy'}
      </button>
      <button type="button" onClick={onDownload} aria-label={`Download ${skill.title}`} className={BTN_DARK}>
        Download
      </button>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-6 z-[110] flex justify-center">
      {message ? (
        <p className="max-w-xl rounded-xl bg-[#111111] px-5 py-3.5 text-sm text-white shadow-xl">{message}</p>
      ) : null}
    </div>
  );
}

function SkillDialog({
  skill,
  toast,
  notify,
  onClose,
}: {
  skill: LibrarySkill;
  toast: string;
  notify: (message: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    let live = true;
    readSkillText(skill).then(
      (t) => live && setText(t),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [skill]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="skill-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto max-h-[88vh] w-[min(820px,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-white p-0 text-[#111111] shadow-2xl backdrop:bg-[#111111]/50 open:flex open:flex-col"
    >
      <div className="px-5 pt-6 sm:px-8">
        <div className="flex items-start justify-between gap-6">
          <h2 id="skill-dialog-title" className="text-2xl font-semibold" style={{ letterSpacing: '-0.02em' }}>
            {skill.title}
          </h2>
          <button type="button" onClick={onClose} className={`rounded px-1 py-1 text-sm font-semibold underline underline-offset-4 ${FOCUS}`}>
            Close
          </button>
        </div>
        <p className="mt-1.5 text-[#475569]">{skill.line}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 pb-5">
          <SkillActions skill={skill} notify={notify} />
          {skill.hasExtras ? (
            <p className="text-sm text-[#64748b]">Includes extra files. Download to get everything.</p>
          ) : null}
        </div>
      </div>
      <div tabIndex={0} className="min-h-40 flex-1 overflow-y-auto border-t border-[#111111]/10 bg-[#f6f9fd] px-5 py-6 sm:px-8">
        {text === null ? (
          <p className="text-[#475569]">
            {failed
              ? "The instructions didn't load. Check your connection and open the skill again."
              : 'Loading the instructions'}
          </p>
        ) : (
          <div className="prose prose-slate prose-headings:font-semibold prose-headings:text-[#111111] prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-pre:whitespace-pre-wrap prose-pre:bg-white prose-pre:text-[#111111] max-w-none break-words text-[#475569]">
            <Markdown
              remarkPlugins={[remarkGfm]}
              // Students read this here, so links stay as words and pictures are left out.
              components={{ a: ({ children }) => <span>{children}</span>, img: () => null }}
            >
              {text}
            </Markdown>
          </div>
        )}
      </div>
      <Toast message={toast} />
    </dialog>
  );
}

export default function SkillsLibrary() {
  const [index, setIndex] = useState<SkillsIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const results = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const notify = useCallback((message: string) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(''), 5500);
  }, []);

  useEffect(() => {
    let live = true;
    fetch(SKILLS_INDEX_URL)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<SkillsIndexFile>;
      })
      .then((file) => {
        if (!live) return;
        const loaded = parseSkillsIndex(file);
        const params = new URLSearchParams(window.location.search);
        const wantedCategory = params.get('c') ?? '';
        const wantedSkill = window.location.hash.match(/^#skill=([\w-]+)$/)?.[1];
        // Keep anything typed while the list was loading.
        setQuery((typed) => typed || (params.get('q') ?? ''));
        setCategory(loaded.categories.some(([key]) => key === wantedCategory) ? wantedCategory : '');
        setOpenSlug(wantedSkill ?? null);
        setIndex(loaded);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      clearTimeout(toastTimer.current);
    };
  }, []);

  // Keep the address in step so a search or a skill can be shared as a link.
  useEffect(() => {
    if (!index) return;
    const params = new URLSearchParams(window.location.search);
    const set = (key: string, value: string) => (value ? params.set(key, value) : params.delete(key));
    set('q', query.trim());
    set('c', category);
    const search = params.toString();
    const hash = openSlug ? `#skill=${openSlug}` : '';
    window.history.replaceState(window.history.state, '', window.location.pathname + (search ? `?${search}` : '') + hash);
  }, [index, query, category, openSlug]);

  const searched = useDeferredValue(query.trim());
  const hits = useMemo(() => (index ? findSkills(index, searched, category) : []), [index, searched, category]);
  const openSkill = useMemo(
    () => (openSlug && index ? index.skills.find((s) => s.slug === openSlug) : undefined),
    [index, openSlug],
  );

  const categoryLabel = index?.categories.find(([key]) => key === category)?.[1];
  const heading = failed
    ? "The skills didn't load. Refresh the page to try again."
    : !index
      ? 'Loading skills'
      : searched
        ? `${hits.length.toLocaleString('en-US')} ${hits.length === 1 ? 'skill' : 'skills'} for “${searched}”${categoryLabel ? ` in ${categoryLabel}` : ''}`
        : (categoryLabel ?? 'Good ones to start with');

  const search = (value: string) => {
    setQuery(value);
    setLimit(PAGE_SIZE);
  };
  const pick = (key: string) => {
    setCategory(key);
    setLimit(PAGE_SIZE);
  };
  const toResults = () => results.current?.scrollIntoView({ block: 'start' });
  const choices: [string, string, number][] = index
    ? [['', 'All skills', index.skills.length], ...index.categories]
    : [];

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <h1 className="text-sm font-semibold text-[#475569]">Free AI skills library</h1>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            toResults();
          }}
        >
          <label
            htmlFor="skill-search"
            className="mt-3 block text-4xl font-normal leading-[1.05] sm:text-6xl"
            style={{ letterSpacing: '-0.03em' }}
          >
            I need help with
          </label>
          <div className="relative mt-6">
            <input
              id="skill-search"
              ref={input}
              type="search"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="a cover letter"
              className="h-16 w-full appearance-none rounded-2xl bg-[#ffbd59] pl-6 pr-28 text-xl font-medium text-[#111111] placeholder:text-[#5c3d00] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#111111] sm:h-20 sm:pl-8 sm:text-3xl [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  search('');
                  input.current?.focus();
                }}
                className={`absolute right-4 top-1/2 -translate-y-1/2 rounded-lg bg-[#111111] px-4 py-2.5 text-sm font-semibold text-white ${FOCUS}`}
              >
                Clear
              </button>
            ) : null}
          </div>
        </form>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[#64748b]">
          <span>Try</span>
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                search(example);
                setCategory('');
                toResults();
              }}
              className={`rounded py-1.5 font-medium text-[#111111] underline decoration-[#d97706] decoration-2 underline-offset-4 ${FOCUS}`}
            >
              {example}
            </button>
          ))}
        </div>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-[#475569]">
          A skill is a set of instructions that makes your AI assistant better at one job.
          {index ? ` ${index.skills.length.toLocaleString('en-US')} free skills are here.` : ''} Copy one into any AI
          chat, or download it and add it to Claude.{' '}
          <a href="#how-to" className={`rounded font-medium text-[#111111] underline underline-offset-4 ${FOCUS}`}>
            See how
          </a>
        </p>
      </section>

      <section
        ref={results}
        aria-label="Skills"
        className="scroll-mt-24 border-t border-[#111111]/10 bg-white"
      >
        <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-8 px-4 py-12 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:px-8">
          <div>
            <label className="block lg:hidden">
              <span className="mb-1.5 block text-sm font-semibold">Category</span>
              <select
                value={category}
                onChange={(e) => pick(e.target.value)}
                className={`h-12 w-full rounded-lg border border-[#111111]/20 bg-white px-3 text-base ${FOCUS}`}
              >
                {choices.map(([key, label, count]) => (
                  <option key={key} value={key}>{`${label} (${count.toLocaleString('en-US')})`}</option>
                ))}
              </select>
            </label>
            <nav aria-label="Categories" className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
              <ul>
                {choices.map(([key, label, count]) => (
                  <li key={key}>
                    <button
                      type="button"
                      aria-current={key === category}
                      onClick={() => {
                        pick(key);
                        toResults();
                      }}
                      className={`flex w-full justify-between gap-3 rounded-lg px-3 py-1.5 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1d4ed8] ${
                        key === category ? 'bg-[#111111] font-semibold text-white' : 'text-[#111111] hover:bg-[#111111]/[0.05]'
                      }`}
                    >
                      {label}
                      <span className={`tabular-nums ${key === category ? 'text-white/80' : 'text-[#64748b]'}`}>
                        {count.toLocaleString('en-US')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="min-h-[60vh] min-w-0">
            <h2 aria-live="polite" className="text-2xl font-normal" style={{ letterSpacing: '-0.03em' }}>
              {heading}
            </h2>
            {index && !hits.length ? (
              <p className="mt-4 max-w-xl text-[#475569]">
                {categoryLabel
                  ? 'Nothing in this category matches. Choose All skills, or try a shorter search.'
                  : 'Nothing matches. Try one or two plain words, like “budget” or “email”.'}
              </p>
            ) : null}
            <ul className="mt-2">
              {hits.slice(0, limit).map((skill) => (
                <li
                  key={skill.slug}
                  className="flex flex-col gap-3 border-b border-[#111111]/10 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
                >
                  <div className="min-w-0">
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOpenSlug(skill.slug)}
                        className={`rounded text-left font-semibold underline-offset-4 hover:underline ${FOCUS}`}
                      >
                        {skill.title}
                      </button>
                    </h3>
                    <p className="mt-0.5 break-words text-sm leading-relaxed text-[#475569]">{skill.line}</p>
                  </div>
                  <SkillActions skill={skill} notify={notify} />
                </li>
              ))}
            </ul>
            {hits.length > limit ? (
              <button type="button" onClick={() => setLimit((n) => n + PAGE_SIZE)} className={`mt-7 ${BTN_PLAIN}`}>
                Show more
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {openSkill ? (
        <SkillDialog key={openSkill.slug} skill={openSkill} toast={toast} notify={notify} onClose={() => setOpenSlug(null)} />
      ) : (
        <Toast message={toast} />
      )}
    </>
  );
}
