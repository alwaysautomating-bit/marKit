import React, { Suspense, lazy, useCallback, useMemo } from 'react';
import { cn } from '../lib/utils';
import { href, type ProjectTab } from '../org/router';
import { projectRecords, SEEDS, type OverridePatch } from '../org/seed';
import type { OrgProject, Workspace } from '../org/types';
import { docsFor } from '../docs/library';
import { DependencyMap } from './DependencyMap';
import { EditorialView } from './EditorialView';
import type { Project as LegacyProject } from '../types';
import { ProjectOverview } from './ProjectOverview';
import { RegistryView } from './RegistryView';
const ReadinessView = lazy(() => import('./ReadinessView').then((m) => ({ default: m.ReadinessView })));
const CaptureView = lazy(() => import('./CaptureView').then((m) => ({ default: m.CaptureView })));
const CampaignsView = lazy(() => import('./CampaignsView').then((m) => ({ default: m.CampaignsView })));
const VideoView = lazy(() => import('./VideoView').then((m) => ({ default: m.VideoView })));
const TasteView = lazy(() => import('./TasteView').then((m) => ({ default: m.TasteView })));
const DocsView = lazy(() => import('./DocsView').then((m) => ({ default: m.DocsView })));
const ProjectView = lazy(() => import('./Workspace').then((m) => ({ default: m.ProjectView })));

function Loading() {
  return <p className="mx-auto max-w-[1400px] px-4 py-16 text-[10px] font-bold uppercase tracking-widest text-ink/40 sm:px-8 md:px-16">Loading…</p>;
}

const ALL_TABS: { tab: ProjectTab; label: string }[] = [
  { tab: 'overview', label: 'Overview' },
  { tab: 'capture', label: 'Capture' },
  { tab: 'readiness', label: 'Readiness' },
  { tab: 'campaigns', label: 'Campaigns' },
  { tab: 'video', label: 'Video' },
  { tab: 'editorial', label: 'Editorial' },
  { tab: 'registry', label: 'Registry' },
  { tab: 'map', label: 'Map' },
  { tab: 'docs', label: 'Docs' },
  { tab: 'taste', label: 'Taste' },
  { tab: 'workspace', label: 'Workspace' },
];

interface Props {
  orgName: string;
  project: OrgProject;
  tab: ProjectTab;
  assetCode?: string;
  sub?: string;
  onUpdate: (projectId: string, updates: Partial<OrgProject>) => void;
  onOverride: (projectId: string, code: string, patch: OverridePatch) => void;
  onResetOverrides: (projectId: string) => void;
}

export function ProjectShell({ orgName, project, tab: requestedTab, assetCode, sub, onUpdate, onOverride, onResetOverrides }: Props) {
  const records = useMemo(() => projectRecords(project), [project]);
  const seed = project.seed ? SEEDS[project.seed] : undefined;
  const editorialMeta = seed?.editorial;
  const docs = useMemo(() => (seed ? docsFor(seed.docRoots, seed.docFiles) : []), [seed]);
  const hasTaste = docs.some((d) => /\/(taste|decisions|rejections)\//.test(d.path));
  const tabs = ALL_TABS.filter((t) => (t.tab !== 'editorial' || editorialMeta) && (t.tab !== 'taste' || hasTaste));
  const tab = tabs.some((t) => t.tab === requestedTab) ? requestedTab : 'overview';

  // The workspace keeps the original Project shape so its behavior is unchanged.
  const legacyProject: LegacyProject = useMemo(
    () => ({ id: project.id, name: project.name, createdAt: project.createdAt, updatedAt: project.updatedAt, ...project.workspace }),
    [project],
  );
  const updateLegacy = useCallback(
    (_id: string, updates: Partial<LegacyProject>) => {
      const { id: _i, name, createdAt: _c, updatedAt: _u, ...workspaceUpdates } = updates;
      onUpdate(project.id, {
        ...(name !== undefined && { name }),
        workspace: { ...project.workspace, ...(workspaceUpdates as Partial<Workspace>) },
      });
    },
    [project, onUpdate],
  );

  return (
    <div>
      <div className="border-b border-ink/10 bg-paper">
        <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-8 md:px-16">
          <nav aria-label="Breadcrumb" className="text-[10px] font-bold uppercase tracking-[0.3em] text-ink/40">
            <a href={href({ name: 'org' })} className="hover:text-accent">{orgName}</a>
            <span className="mx-2">/</span>
            <span className="text-ink">{project.prefix}</span>
          </nav>
          <h1 className="mt-3 font-serif text-[clamp(2.25rem,7vw,5rem)] font-black uppercase leading-[0.9] tracking-tighter">
            {project.name}
          </h1>
          <div role="tablist" className="-mx-4 mt-6 flex gap-6 overflow-x-auto px-4 sm:mx-0 sm:px-0 md:gap-10">
            {tabs.map((t) => (
              <a
                key={t.tab}
                role="tab"
                aria-selected={tab === t.tab}
                href={href({ name: 'project', projectId: project.id, tab: t.tab })}
                className={cn(
                  '-mb-px whitespace-nowrap border-b-2 pb-3 text-[11px] font-bold uppercase tracking-[0.25em] transition-colors',
                  tab === t.tab ? 'border-accent text-ink' : 'border-transparent text-ink/40 hover:text-ink',
                )}
              >
                {t.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {tab === 'overview' && (
        <ProjectOverview project={project} records={records} onUpdate={onUpdate} onResetOverrides={onResetOverrides} />
      )}
      {tab === 'registry' && (
        <RegistryView project={project} records={records} assetCode={assetCode} onOverride={onOverride} docPaths={docs.map((d) => d.path)} />
      )}
      {tab === 'map' && <DependencyMap project={project} records={records} selected={sub} />}
      <Suspense fallback={<Loading />}>
      {tab === 'readiness' && <ReadinessView project={project} records={records} docs={docs} kitId={sub} />}
      {tab === 'capture' && (
        <CaptureView project={project} records={records} docs={docs} assetCode={sub} onUpdate={onUpdate} onOverride={onOverride} />
      )}
      {tab === 'campaigns' && (
        <CampaignsView project={project} records={records} sub={sub} onUpdate={onUpdate} />
      )}
      {tab === 'video' && <VideoView project={project} docs={docs} sub={sub} onUpdate={onUpdate} />}
      {tab === 'taste' && <TasteView project={project} docs={docs} />}
      {tab === 'docs' && (
        <DocsView
          docs={docs}
          currentPath={sub}
          linkFor={(path) => href({ name: 'project', projectId: project.id, tab: 'docs', sub: path })}
          externalLinkFor={(path) => href({ name: 'doc', path })}
          emptyMessage="No repo docs for this project yet. Docs come from the brand folders in the repo; the org page links the shared library."
        />
      )}
      {tab === 'editorial' && editorialMeta && (
        <EditorialView project={project} meta={editorialMeta} storyId={sub} onChange={(editorial) => onUpdate(project.id, { editorial })} />
      )}
      {tab === 'workspace' && <ProjectView project={legacyProject} updateProject={updateLegacy} />}
      </Suspense>
    </div>
  );
}
