import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { AppRoutes, RouteNamesMap } from '../constants/routes';

export function useBreadcrumbs() {
  const location = useLocation();
  const getRouteName = (segment: string): string | undefined => {
    const key = Object.keys(AppRoutes).find(
      (k) => AppRoutes[k as keyof typeof AppRoutes] === segment,
    ) as keyof typeof AppRoutes | undefined;

    return key ? RouteNamesMap[key] : undefined;
  };
  const breadcrumbs = useMemo(() => {
    const pathnames = location.pathname.split('/').filter((x) => x);
    return pathnames.map((value, index) => {
      const to = `/${pathnames.slice(0, index + 1).join('/')}`;
      const name = getRouteName(value) || value.charAt(0).toUpperCase() + value.slice(1);
      return {
        name,
        to,
        isLast: index === pathnames.length - 1,
      };
    });
  }, [location.pathname]);

  return breadcrumbs;
}
