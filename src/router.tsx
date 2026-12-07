import React, { createContext, useContext, useEffect, useState } from 'react';

export type RoutePath =
  | '/'
  | '/como-funciona'
  | '/soluciones'
  | '/planes'
  | '/contacto'
  | '/demo'
  | '/postular'
  | '/empresas';

interface RouterContextValue {
  path: RoutePath;
  query: URLSearchParams;
  navigate: (to: string) => void;
}

const VALID_PATHS: RoutePath[] = [
  '/',
  '/como-funciona',
  '/soluciones',
  '/planes',
  '/contacto',
  '/demo',
  '/postular',
  '/empresas'
];

function normalizePath(rawPathname: string): RoutePath {
  const clean = rawPathname.replace(/\/+$/, '') || '/';
  return (VALID_PATHS.includes(clean as RoutePath) ? clean : '/') as RoutePath;
}

const RouterContext = createContext<RouterContextValue>({
  path: '/',
  query: new URLSearchParams(),
  navigate: () => {}
});

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [path, setPath] = useState<RoutePath>(() => normalizePath(window.location.pathname));
  const [query, setQuery] = useState<URLSearchParams>(() => new URLSearchParams(window.location.search));

  useEffect(() => {
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname));
      setQuery(new URLSearchParams(window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (to: string) => {
    const url = new URL(to, window.location.origin);
    window.history.pushState({}, '', url.pathname + url.search);
    setPath(normalizePath(url.pathname));
    setQuery(new URLSearchParams(url.search));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <RouterContext.Provider value={{ path, query, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};

export function useRouter() {
  return useContext(RouterContext);
}
