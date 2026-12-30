/** Hash routing with no dependency: #/p/blue-dot-dallas/registry/IDN-005 */
import { useEffect, useState } from 'react';

export type ProjectTab = 'overview' | 'capture' | 'readiness' | 'campaigns' | 'video' | 'registry' | 'map' | 'docs' | 'taste' | 'editorial' | 'workspace';

const TABS: ProjectTab[] = ['overview', 'capture', 'readiness', 'campaigns', 'video', 'registry', 'map', 'docs', 'taste', 'editorial', 'workspace'];

export type Route =
  | { name: 'org' }
  /** An org-level (shared) doc, by repo path. */
  | { name: 'doc'; path: string }
  /**
   * assetCode: registry asset. sub: map category, docs path or story id.
   */
  | { name: 'project'; projectId: string; tab: ProjectTab; assetCode?: string; sub?: string };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'doc' && parts.length > 1) return { name: 'doc', path: parts.slice(1).join('/') };
  if (parts[0] === 'p' && parts[1]) {
    const tab = (TABS as string[]).includes(parts[2]) ? (parts[2] as ProjectTab) : 'overview';
    const rest = parts.slice(3).join('/') || undefined;
    if (tab === 'registry') return { name: 'project', projectId: parts[1], tab, assetCode: rest };
    return { name: 'project', projectId: parts[1], tab, sub: tab === 'overview' || tab === 'workspace' ? undefined : rest };
  }
  return { name: 'org' };
}

const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/');

export function href(route: Route): string {
  if (route.name === 'org') return '#/';
  if (route.name === 'doc') return `#/doc/${encodePath(route.path)}`;
  const base = `#/p/${encodeURIComponent(route.projectId)}`;
  if (route.tab === 'overview') return base;
  const rest = route.tab === 'registry' ? route.assetCode : route.sub;
  return rest ? `${base}/${route.tab}/${encodePath(rest)}` : `${base}/${route.tab}`;
}

export function navigate(route: Route): void {
  window.location.hash = href(route);
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
