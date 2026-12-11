import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { lezer } from '@lezer/generator/rollup';
import { defineConfig, type Plugin } from 'vite';
import { carriedText } from './src/skill/carriedDocs.ts';
import { specificationForSkill, withSpecification } from './src/skill/specificationText.ts';

const ROOT = resolve(import.meta.dirname, '../..');

/** The specification, which every skill with a script carries. */
const SPECIFICATION = 'docs/reference/specification.md';

/** What is generated into each agent skill. `vite build --mode <key>` builds one of them. */
const SKILLS = {
  // The default mode of `vite build`.
  production: {
    name: 'dav-diagrams',
    entry: 'src/skill/checkEntry.ts',
    script: 'dav-check.mjs',
    // Each document in `references/`, and the file of the repository it is a copy of.
    docs: {
      'specification.md': SPECIFICATION,
      'layout.md': 'docs/layout/README.md',
      'large-diagrams.md': 'docs/guide/large-diagrams.md',
      'checker.md': 'docs/reference/checker.md',
    },
    examples: true,
    // Its SKILL.md carries the rules of the specification, between two marker lines.
    specification: true,
  },
  reading: {
    name: 'dav-reading',
    entry: 'src/skill/outlineEntry.ts',
    script: 'dav-outline.mjs',
    docs: { 'specification.md': SPECIFICATION },
    examples: false,
    specification: false,
  },
} as const;

type Skill = (typeof SKILLS)[keyof typeof SKILLS];

/**
 * Skills without a script, so no mode builds them. Each carries documents alone: the name in
 * `references/`, and the file of the repository it is a copy of.
 */
const WITHOUT_SCRIPT = [
  {
    name: 'dav-cli',
    references: { 'manual.md': 'apps/cli/README.md', 'checker.md': 'docs/reference/checker.md' },
  },
] as const;

/** Writes the documents of a skill anew, so that one it no longer carries does not stay. */
function writeReferences(skill: string, sources: Readonly<Record<string, string>>): void {
  const references = resolve(ROOT, 'skills', skill, 'references');
  rmSync(references, { recursive: true, force: true });
  mkdirSync(references, { recursive: true });
  for (const name of Object.keys(sources)) {
    const text = readFileSync(resolve(ROOT, sources[name] as string), 'utf8');
    writeFileSync(resolve(references, name), carriedText(name, text, sources));
  }
}

/** Writes the rules of the specification into the SKILL.md of a skill, as it carries them. */
function writeSpecification(skill: string, carried: readonly string[]): void {
  const path = resolve(ROOT, 'skills', skill, 'SKILL.md');
  const specification = readFileSync(resolve(ROOT, SPECIFICATION), 'utf8');
  const rules = specificationForSkill(specification, carried);
  writeFileSync(path, withSpecification(readFileSync(path, 'utf8'), rules));
}

/** The VSIX contains only apps/vscode, so the install command needs its own copy of a skill. */
function packageSkill(name: string): void {
  const packaged = resolve(import.meta.dirname, 'dist/skill', name);
  rmSync(packaged, { recursive: true, force: true });
  cpSync(resolve(ROOT, 'skills', name), packaged, { recursive: true });
}

function assembleSkill(skill: Skill): Plugin {
  const dir = resolve(ROOT, 'skills', skill.name);
  return {
    name: 'assemble-skill',
    closeBundle() {
      writeReferences(skill.name, skill.docs);
      if (skill.specification) writeSpecification(skill.name, Object.keys(skill.docs));

      if (skill.examples) {
        const examples = resolve(dir, 'assets/examples');
        rmSync(examples, { recursive: true, force: true });
        cpSync(resolve(ROOT, 'examples'), examples, { recursive: true });
        if (readdirSync(examples).length === 0) throw new Error('No examples to bundle');
      }

      packageSkill(skill.name);
      // The skills without a script go with the first build, so that `build:skill` covers them all.
      if (skill === SKILLS.production) {
        for (const { name, references } of WITHOUT_SCRIPT) {
          writeReferences(name, references);
          packageSkill(name);
        }
      }
    },
  };
}

/**
 * Bundles a skill's script, then assembles the skill's other generated files. The script
 * carries the parser, so that it needs no install.
 * The output is committed, because the skills can be installed directly from the repository.
 */
export default defineConfig(({ mode }) => {
  const skill = SKILLS[mode as keyof typeof SKILLS];
  if (!skill) throw new Error(`No skill is built in mode "${mode}"`);
  return {
    plugins: [lezer(), assembleSkill(skill)],
    build: {
      outDir: resolve(ROOT, 'skills', skill.name, 'scripts'),
      emptyOutDir: true,
      minify: true,
      target: 'node18',
      lib: {
        entry: resolve(import.meta.dirname, skill.entry),
        formats: ['es'],
        fileName: () => skill.script,
      },
      rollupOptions: {
        external: [/^node:/],
        output: {
          banner: `// Generated from apps/vscode/${skill.entry}. Do not edit.`,
        },
      },
    },
  };
});
