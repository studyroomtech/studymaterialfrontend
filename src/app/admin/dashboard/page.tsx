'use client';

// Admin dashboard: Study Material and Test Series, one tab each.
//
// Each tab's component owns its admin guard: it shows a loading state until the
// token is read and redirects a visitor who is not an admin. The tab bar waits
// for the same check, so it never shows to anyone else.
//
// The open tab is local state. It is mirrored in the address hash so a reload,
// or the test editor's link back, opens the same tab again. The hash can only
// be read in the browser, so no tab is mounted (and none starts loading) until
// it has been.

import { useEffect, useState } from 'react';

import LoadingIndicator from '@/components/LoadingIndicator/LoadingIndicator';
import StudyMaterialTab from '@/components/StudyMaterialTab/StudyMaterialTab';
import TestSeriesManager from '@/components/TestSeriesManager/TestSeriesManager';
import { TEST_SERIES_TAB_ID } from '@/components/TestSeriesManager/TestSeriesManager.constant';
import { useAccessToken } from '@/hooks/useAccessToken';

import {
  DASHBOARD_TABS,
  DASHBOARD_TABS_LABEL,
  MATERIALS_TAB_ID,
} from './page.constant';
import styles from './page.module.scss';

function AdminDashboardPage() {
  const { isAdmin } = useAccessToken();
  // The id of the open tab; null until the address hash has been read.
  const [tab, setTab] = useState<string | null>(null);

  useEffect(() => {
    setTab(
      window.location.hash === `#${TEST_SERIES_TAB_ID}`
        ? TEST_SERIES_TAB_ID
        : MATERIALS_TAB_ID,
    );
  }, []);

  const selectTab = (id: string): void => {
    setTab(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  if (tab === null) {
    return <LoadingIndicator fullPanel />;
  }

  return (
    <>
      {isAdmin && (
        <nav className={styles.tabs} aria-label={DASHBOARD_TABS_LABEL}>
          <div className={styles.tabList}>
            {DASHBOARD_TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={tab === id ? styles.tabOpen : styles.tab}
                aria-pressed={tab === id}
                onClick={() => selectTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </nav>
      )}
      {tab === TEST_SERIES_TAB_ID ? <TestSeriesManager /> : <StudyMaterialTab />}
    </>
  );
}

export default AdminDashboardPage;
