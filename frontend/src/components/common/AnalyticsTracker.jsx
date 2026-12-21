import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView, initGlobalTrackingListeners } from '../../lib/analytics';

const AnalyticsTracker = () => {
  const location = useLocation();
  const lastTrackedRef = useRef('');

  useEffect(() => {
    return initGlobalTrackingListeners();
  }, []);

  useEffect(() => {
    const key = `${location.pathname}${location.search}`;
    if (lastTrackedRef.current === key) return;
    lastTrackedRef.current = key;

    // Defer slightly so document.title updates if a page sets it on mount
    const timer = setTimeout(() => {
      trackPageView({
        path: location.pathname,
        search: location.search,
        title: document.title,
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [location.pathname, location.search]);

  return null;
};

export default AnalyticsTracker;
