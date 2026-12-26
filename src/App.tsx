import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { exportState, loadState, newProject, parseImport, saveState } from './org/store';
import { href, navigate, useHashRoute } from './org/router';
import { withOverride, type OverridePatch } from './org/seed';
import type { OrgProject, OrgState, StarterSet } from './org/types';
import { OrgHome } from './screens/OrgHome';
import { ProjectShell } from './screens/ProjectShell';
import { cn } from './lib/utils';
import { DOCS } from './docs/library';
const DocsView = lazy(() => import('./screens/DocsView').then((m) => ({ default: m.DocsView })));

// Error Boundary Component
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      let message = "Something went wrong.";
      try {
        const errInfo = JSON.parse(this.state.error.message);
        if (errInfo.error.includes("insufficient permissions")) {
          message = "You don't have permission to perform this action. Please check your account or contact support.";
        }
      } catch (e) {
        // Not a JSON error
      }
      return (
        <div className="min-h-screen bg-paper flex items-center justify-center p-12 text-center">
          <div className="max-w-md space-y-6">
            <h2 className="text-4xl font-serif font-black uppercase tracking-tighter">System Error</h2>
            <p className="text-lg font-serif italic text-ink/60">{message}</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-ink text-paper px-8 py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-accent transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [state, setState] = useState<OrgState>(() => loadState());
  const route = useHashRoute();

  useEffect(() => {
    saveState(state);
  }, [state]);

  const updateProject = useCallback((projectId: string, updates: Partial<OrgProject>) => {
    setState((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === projectId ? { ...p, ...updates, updatedAt: Date.now() } : p)),
    }));
  }, []);

  const overrideRecord = useCallback((projectId: string, code: string, patch: OverridePatch) => {
    setState((s) => ({
      ...s,
      projects: s.projects.map((p) =>
        p.id === projectId ? { ...p, registryOverrides: withOverride(p, code, patch), updatedAt: Date.now() } : p,
      ),
    }));
  }, []);

  const resetOverrides = useCallback((projectId: string) => updateProject(projectId, { registryOverrides: {} }), [updateProject]);

  const createProject = (name: string, starter: StarterSet) => {
    const project = newProject(name, starter, state.projects);
    setState((s) => ({
      ...s,
      org: { ...s.org, projectIds: [...s.org.projectIds, project.id] },
      projects: [...s.projects, project],
    }));
    navigate({ name: 'project', projectId: project.id, tab: 'overview' });
  };

  const deleteProject = (projectId: string) => {
    setState((s) => ({
      ...s,
      org: { ...s.org, projectIds: s.org.projectIds.filter((id) => id !== projectId) },
      projects: s.projects.filter((p) => p.id !== projectId),
    }));
  };

  const importFile = async (file: File) => {
    try {
      const next = parseImport(await file.text());
      if (window.confirm(`Replace everything in this browser with “${next.org.name}” (${next.projects.length} projects)?`)) {
        setState(next);
        navigate({ name: 'org' });
      }
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Import failed.');
    }
  };

  const project = route.name === 'project' ? state.projects.find((p) => p.id === route.projectId) : undefined;

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col overflow-x-hidden bg-paper">
        <nav className="fixed left-0 top-0 z-50 flex h-16 w-full items-center justify-between gap-4 border-b border-ink/10 bg-paper/90 px-4 backdrop-blur-md md:px-8">
          <div className="flex min-w-0 items-center gap-4 md:gap-8">
            <a href={href({ name: 'org' })} className="font-serif text-xl font-black uppercase tracking-tighter md:text-2xl">
              markitABLE
            </a>
            <div className="hidden min-w-0 gap-6 overflow-x-auto text-[10px] font-bold uppercase tracking-widest text-ink/40 md:flex">
              <a href={href({ name: 'org' })} className={cn('whitespace-nowrap hover:text-ink', route.name === 'org' && 'text-ink')}>
                {state.org.name}
              </a>
              {state.projects.map((p) => (
                <a
                  key={p.id}
                  href={href({ name: 'project', projectId: p.id, tab: route.name === 'project' ? route.tab : 'overview' })}
                  className={cn('whitespace-nowrap hover:text-ink', project?.id === p.id && 'text-accent')}
                >
                  {p.name}
                </a>
              ))}
            </div>
          </div>
          <span className="hidden whitespace-nowrap text-[10px] font-bold uppercase tracking-widest text-ink/40 sm:block">
            Local Browser Mode
          </span>
        </nav>

        <main className="w-full flex-1 pt-16">
          {route.name === 'org' && (
            <OrgHome
              state={state}
              onCreate={createProject}
              onDelete={deleteProject}
              onExport={() => exportState(state)}
              onImport={importFile}
            />
          )}
          {route.name === 'doc' && (
            <div>
              <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-8 md:px-16">
                <nav aria-label="Breadcrumb" className="text-[10px] font-bold uppercase tracking-[0.3em] text-ink/40">
                  <a href={href({ name: 'org' })} className="hover:text-accent">{state.org.name}</a>
                  <span className="mx-2">/</span>
                  <span className="text-ink">Library</span>
                </nav>
              </div>
              <Suspense fallback={null}>
                <DocsView docs={DOCS} currentPath={route.path} linkFor={(path) => href({ name: 'doc', path })} />
              </Suspense>
            </div>
          )}
          {route.name === 'project' && project && (
            <ProjectShell
              orgName={state.org.name}
              project={project}
              tab={route.tab}
              assetCode={route.assetCode}
              sub={route.sub}
              onUpdate={updateProject}
              onOverride={overrideRecord}
              onResetOverrides={resetOverrides}
            />
          )}
          {route.name === 'project' && !project && (
            <div className="mx-auto max-w-xl px-6 py-24 text-center">
              <h1 className="font-serif text-4xl font-black uppercase tracking-tighter">No such project</h1>
              <p className="mt-4 font-serif italic text-ink/60">It may have been deleted from this browser.</p>
              <a href={href({ name: 'org' })} className="mt-8 inline-block bg-ink px-8 py-3 text-[10px] font-bold uppercase tracking-widest text-paper hover:bg-accent">
                Back to {state.org.name}
              </a>
            </div>
          )}
        </main>
      </div>
    </ErrorBoundary>
  );
}
