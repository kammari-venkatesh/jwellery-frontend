import { createContext, useContext } from 'react';

export const AdminBasePathContext = createContext('');

function normalizeBasePath(basePath) {
  if (!basePath || basePath === '/') return '';
  return `/${String(basePath).replace(/^\/+|\/+$/g, '')}`;
}

/** Joins an admin sub-path cleanly onto `basePath` (`''` standalone or `'/admin'` unified). */
export function joinAdminPath(basePath, subpath = '') {
  const cleanBase = normalizeBasePath(basePath);
  const cleanSub = !subpath || subpath === '/' ? '' : `/${String(subpath).replace(/^\/+/, '')}`;
  return `${cleanBase}${cleanSub}` || '/';
}

/** Strips the admin base prefix for breadcrumb and active-route matching. */
export function stripAdminBase(pathname, basePath = '') {
  const cleanBase = normalizeBasePath(basePath);
  const cleanPath = pathname || '/';
  if (!cleanBase) return cleanPath;
  if (cleanPath === cleanBase) return '/';
  if (cleanPath.startsWith(`${cleanBase}/`)) {
    return cleanPath.slice(cleanBase.length) || '/';
  }
  return cleanPath;
}

export function useAdminBasePath() {
  return useContext(AdminBasePathContext);
}

export function useAdminPath() {
  const basePath = useAdminBasePath();
  return (subpath = '') => joinAdminPath(basePath, subpath);
}
