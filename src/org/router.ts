/** Hash routing with no dependency: #/p/blue-dot-dallas/registry/IDN-005 */
import { useEffect, useState } from 'react';

export type ProjectTab = 'overview' | 'registry' | 'workspace';

export type Route =
  | { name: 'org' }
  | { name: 'project'; projectId: string; tab: ProjectTab; assetCode?: string };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'p' && parts[1]) {
    const tab = parts[2] === 'registry' || parts[2] === 'workspace' ? parts[2] : 'overview';
    return { name: 'project', projectId: parts[1], tab, assetCode: tab === 'registry' ? parts[3] : undefined };
  }
  return { name: 'org' };
}

export function href(route: Route): string {
  if (route.name === 'org') return '#/';
  const base = `#/p/${encodeURIComponent(route.projectId)}`;
  if (route.tab === 'overview') return base;
  if (route.tab === 'registry' && route.assetCode) return `${base}/registry/${encodeURIComponent(route.assetCode)}`;
  return `${base}/${route.tab}`;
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
