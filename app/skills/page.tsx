import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGES } from '@/app/lib/og-defaults';
import SkillsLibrary from './SkillsLibrary';

const TITLE = 'Free AI Skills Library';
const DESCRIPTION =
  'Search thousands of free skills for Claude, ChatGPT and other AI assistants. Copy one into a chat, or download it and add it to Claude.';
const URL = 'https://www.agile36.com/skills';

export const metadata: Metadata = {
  title: `${TITLE} | Agile36`,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    images: [...DEFAULT_OG_IMAGES],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: 'Agile36',
    type: 'website',
  },
};

const stepList = 'mt-5 list-decimal space-y-2.5 pl-5 text-[#475569] marker:font-semibold marker:text-[#111111] [&_b]:font-semibold [&_b]:text-[#111111]';

export default function SkillsPage() {
  return (
    <div className="min-h-screen bg-[#f6f9fd] text-[#111111]">
      <SkillsLibrary />

      <section id="how-to" className="scroll-mt-24 border-t border-[#111111]/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-normal sm:text-4xl" style={{ letterSpacing: '-0.03em' }}>
            How to use a skill
          </h2>
          <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-16">
            <div>
              <h3 className="text-xl font-semibold">Copy it</h3>
              <p className="mt-1 text-[#475569]">
                Works in Claude, ChatGPT, Gemini and Copilot. The skill lasts for that one chat.
              </p>
              <ol className={stepList}>
                <li>Press <b>Copy</b> on any skill.</li>
                <li>Open a new chat and paste.</li>
                <li>Add what you need on the next line, then send.</li>
              </ol>
            </div>
            <div>
              <h3 className="text-xl font-semibold">Download it</h3>
              <p className="mt-1 text-[#475569]">
                Adds the skill to Claude for good, so it&apos;s ready in every chat. Works on free and paid plans.
              </p>
              <ol className={stepList}>
                <li>Press <b>Download</b>. Keep the file zipped.</li>
                <li>
                  In Claude, open <b>Settings</b>, then <b>Capabilities</b>, and turn on{' '}
                  <b>Code execution and file creation</b>. You only do this once.
                </li>
                <li>
                  Open <b>Customize</b>, then <b>Skills</b>. Press <b>+</b>, <b>Create skill</b>, then{' '}
                  <b>Upload a skill</b>, and choose the file. If your sidebar says <b>Plugins</b> instead, open it,
                  press <b>Add</b>, then <b>Upload plugin</b>.
                </li>
                <li>Make sure the skill is switched on, then ask Claude for what you need.</li>
              </ol>
            </div>
          </div>
          <p className="mt-12 max-w-3xl text-sm leading-relaxed text-[#64748b]">
            Some skills connect to other apps, and those may need an account of their own. Use the hacking skills only
            on systems you own or have permission to test. The people who wrote each skill are credited inside its
            download.
          </p>
        </div>
      </section>
    </div>
  );
}
