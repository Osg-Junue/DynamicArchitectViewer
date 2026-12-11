/** How the skill build carries documents of the repository into the references of a skill. */
import { posix } from 'node:path';

/** The files of the repository on `main`, as a skill installed anywhere links to them. */
export const REPOSITORY_URL = 'https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/';
/** An image of the repository on `main`: the file itself, which a page can show. */
const IMAGE_URL = 'https://github.com/Osg-Junue/DynamicArchitectViewer/raw/main/';

/** A Markdown link or image, `[text](target)` or `![text](target)`; the text may hold `[...]`. */
const LINK = /(!?)\[((?:[^[\]]|\[[^\]]*\])*)\]\(([^)\s]+)\)/g;

/**
 * A document as a skill carries it. `sources` names, for each document the skill carries, the
 * file of the repository it is a copy of. A link to a document the skill carries too leads to
 * that copy, so that it stays in the skill; every other relative link leads to the file on
 * GitHub, an image to the image itself.
 */
export function carriedText(
  name: string,
  text: string,
  sources: Readonly<Record<string, string>>,
): string {
  const source = sources[name];
  if (source === undefined) throw new Error(`The skill carries no ${name}`);
  const copies = new Map(Object.entries(sources).map(([doc, file]) => [file, doc]));
  return text.replace(LINK, (link, image: string, label: string, target: string) => {
    if (/^[a-z][a-z+.-]*:/i.test(target) || target.startsWith('#')) return link;
    const hash = target.indexOf('#');
    const anchor = hash < 0 ? '' : target.slice(hash);
    const file = posix.normalize(
      posix.join(posix.dirname(source), hash < 0 ? target : target.slice(0, hash)),
    );
    const copy = image ? undefined : copies.get(file);
    const to = copy ?? `${image ? IMAGE_URL : REPOSITORY_URL}${file}`;
    return `${image}[${label}](${to}${anchor})`;
  });
}

/** The anchors of the headings of a Markdown text, as GitHub makes them. */
export function anchorsOf(text: string): Set<string> {
  return new Set(
    [...text.matchAll(/^#{1,6} (.+)$/gm)].map(([, title = '']) =>
      title
        .toLowerCase()
        .replace(/[^\p{L}\p{N} _-]/gu, '')
        .replace(/ /g, '-'),
    ),
  );
}
