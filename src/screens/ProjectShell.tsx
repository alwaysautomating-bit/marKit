import React, { useCallback, useMemo } from 'react';
import { cn } from '../lib/utils';
import { href, type ProjectTab } from '../org/router';
import { projectRecords, type OverridePatch } from '../org/seed';
import type { OrgProject, Workspace } from '../org/types';
import type { Project as LegacyProject } from '../types';
import { ProjectOverview } from './ProjectOverview';
import { RegistryView } from './RegistryView';
import { ProjectView } from './Workspace';

const TABS: { tab: ProjectTab; label: string }[] = [
  { tab: 'overview', label: 'Overview' },
  { tab: 'registry', label: 'Registry' },
  { tab: 'workspace', label: 'Workspace' },
];

interface Props {
  orgName: string;
  project: OrgProject;
  tab: ProjectTab;
  assetCode?: string;
  onUpdate: (projectId: string, updates: Partial<OrgProject>) => void;
  onOverride: (projectId: string, code: string, patch: OverridePatch) => void;
  onResetOverrides: (projectId: string) => void;
}

export function ProjectShell({ orgName, project, tab, assetCode, onUpdate, onOverride, onResetOverrides }: Props) {
  const records = useMemo(() => projectRecords(project), [project]);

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
          <div role="tablist" className="mt-6 flex gap-6 overflow-x-auto md:gap-10">
            {TABS.map((t) => (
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
        <RegistryView project={project} records={records} assetCode={assetCode} onOverride={onOverride} />
      )}
      {tab === 'workspace' && <ProjectView project={legacyProject} updateProject={updateLegacy} />}
    </div>
  );
}
