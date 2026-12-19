import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FileText } from 'lucide-react';
import { cn } from '../lib/utils';
import {
  DOC_GROUPS,
  DOCS_BY_PATH,
  IMAGES,
  isExternal,
  loadPreview,
  resolvePath,
  type Doc,
  type Preview,
} from '../docs/library';
import { Kicker } from './shared';

interface Props {
  docs: Doc[];
  currentPath?: string;
  /** Href for a doc inside this view. */
  linkFor: (path: string) => string;
  /** Href for a doc outside this view's set (e.g. another project's), if any. */
  externalLinkFor?: (path: string) => string;
  emptyMessage?: string;
}

export function DocsView({ docs, currentPath, linkFor, externalLinkFor, emptyMessage }: Props) {
  const current = (currentPath && docs.find((d) => d.path === currentPath)) || docs[0];
  const inSet = useMemo(() => new Set(docs.map((d) => d.path)), [docs]);
  const readerRef = useRef<HTMLElement>(null);
  const firstPath = useRef(current?.path);

  // When switching docs, bring the reader to the top (not on first load).
  useEffect(() => {
    if (current?.path === firstPath.current) return;
    firstPath.current = undefined;
    const el = readerRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }, [current?.path]);

  if (!docs.length) {
    return <p className="mx-auto max-w-[1400px] px-4 py-16 font-serif italic text-ink/50 sm:px-8 md:px-16">{emptyMessage ?? 'No docs yet.'}</p>;
  }

  const docHref = (path: string) => (inSet.has(path) ? linkFor(path) : DOCS_BY_PATH.has(path) && externalLinkFor ? externalLinkFor(path) : undefined);

  return (
    <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-10 sm:px-8 md:px-16 lg:grid-cols-[280px_minmax(0,1fr)]">
      <nav aria-label="Docs" className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
        {/* Phone: a compact picker; desktop: the full list. */}
        <label className="block lg:hidden">
          <span className="sr-only">Choose a doc</span>
          <select
            value={current.path}
            onChange={(e) => (window.location.hash = linkFor(e.target.value))}
            className="w-full border-b border-ink/20 bg-transparent py-2 font-serif text-lg focus:border-accent focus:outline-none"
          >
            {DOC_GROUPS.map((group) => {
              const inGroup = docs.filter((d) => d.group === group);
              return inGroup.length ? (
                <optgroup key={group} label={group}>
                  {inGroup.map((d) => <option key={d.path} value={d.path}>{d.title}</option>)}
                </optgroup>
              ) : null;
            })}
          </select>
        </label>
        <div className="hidden space-y-8 lg:block">
          {DOC_GROUPS.map((group) => {
            const inGroup = docs.filter((d) => d.group === group);
            if (!inGroup.length) return null;
            return (
              <section key={group}>
                <Kicker>{group} <span className="text-ink/25">{inGroup.length}</span></Kicker>
                <ul className="mt-3 space-y-0.5">
                  {inGroup.map((d) => (
                    <li key={d.path}>
                      <a
                        href={linkFor(d.path)}
                        aria-current={d.path === current.path ? 'page' : undefined}
                        className={cn(
                          'block border-l-2 py-1.5 pl-3 text-sm leading-snug transition-colors',
                          d.path === current.path ? 'border-accent font-semibold text-ink' : 'border-transparent text-ink/60 hover:text-ink',
                        )}
                      >
                        {d.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </nav>

      <article ref={readerRef} className="min-w-0 scroll-mt-20">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-ink/10 pb-3 text-[10px] font-bold uppercase tracking-widest text-ink/40">
          <FileText className="h-3.5 w-3.5" />
          <span>{current.group}</span>
          <span className="break-all font-mono normal-case tracking-normal text-ink/40">{current.path}</span>
        </div>
        {current.previewPath && <PreviewFrame key={current.previewPath} path={current.previewPath} title={current.title} />}
        <div className="doc-prose mt-8 max-w-3xl">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href: target, children }) => {
                if (!target || isExternal(target)) {
                  return <a href={target} target={target?.startsWith('#') ? undefined : '_blank'} rel="noreferrer">{children}</a>;
                }
                const resolved = resolvePath(current.path, target);
                const docLink = docHref(resolved);
                if (docLink) return <a href={docLink}>{children}</a>;
                const image = IMAGES.get(resolved);
                if (image) return <a href={image} target="_blank" rel="noreferrer">{children}</a>;
                return <span className="underline decoration-dotted" title={`${resolved} (not viewable in the app)`}>{children}</span>;
              },
              img: ({ src, alt }) => {
                const url = typeof src === 'string' && !isExternal(src) ? IMAGES.get(resolvePath(current.path, src)) : src;
                return url ? <img src={url as string} alt={alt ?? ''} loading="lazy" /> : <span className="text-ink/40">[{alt}]</span>;
              },
              table: ({ children }) => (
                <div className="my-6 overflow-x-auto"><table>{children}</table></div>
              ),
            }}
          >
            {current.body}
          </ReactMarkdown>
        </div>
      </article>
    </div>
  );
}

/** A component preview from the design package, scaled to fit. */
function PreviewFrame({ path, title }: { path: string; title: string }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [failed, setFailed] = useState(false);
  const [width, setWidth] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    loadPreview(path).then((p) => alive && (p ? setPreview(p) : setFailed(true))).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [path]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isPage = !!preview && !preview.width;
  const scale = preview?.width && width ? Math.min(1, width / preview.width) : 1;

  return (
    <figure className="mt-8">
      <div ref={boxRef} className="w-full overflow-hidden border border-ink/10 bg-white" style={{ height: preview ? (isPage ? 'min(80vh, 900px)' : (preview.height ?? 640) * scale) : 240 }}>
        {preview ? (
          <iframe
            title={`${title} preview`}
            srcDoc={preview.html}
            sandbox=""
            loading="lazy"
            style={
              isPage
                ? { width: '100%', height: '100%', border: 0 }
                : { width: preview.width, height: preview.height, transform: `scale(${scale})`, transformOrigin: '0 0', border: 0 }
            }
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-ink/40">{failed ? 'Preview unavailable.' : 'Loading preview…'}</div>
        )}
      </div>
      <figcaption className="mt-2 text-[10px] font-bold uppercase tracking-widest text-ink/40">
        {isPage ? 'Original artifact · scroll inside the frame' : 'Preview from the design package'}
      </figcaption>
    </figure>
  );
}
