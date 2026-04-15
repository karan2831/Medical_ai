'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import OverviewTab from '@/components/dashboard/OverviewTab';
import ProfileTab from '@/components/dashboard/ProfileTab';
import SettingsTab from '@/components/dashboard/SettingsTab';
import styles from './Dashboard.module.css';
import { useAuth } from '@/hooks/useAuth';

type TabType = 'OVERVIEW' | 'PROFILE' | 'SETTINGS';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabType>('OVERVIEW');
  const { user, loading, getDisplayName } = useAuth();
  const router = useRouter();

  // Auth guard: wait for auth check, then redirect if unauthenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Show loading state while auth check is in progress
  if (loading) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <section style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', opacity: 0.5 }}>
            <div style={{ fontSize: '2rem', marginBottom: '16px' }}>⏳</div>
            <p>Authenticating your session...</p>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  // Render nothing while redirecting (user is null but loading is done)
  if (!user) return null;

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <section style={{ flex: 1, padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
            <div>
              <h1 style={{ marginBottom: '4px' }}>Health Dashboard</h1>
              <p style={{ opacity: 0.6 }}>Manage your medical data and AI-driven health insights.</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 800, color: 'var(--primary)' }}>
                {getDisplayName()}
              </div>
              <div style={{ fontSize: '0.85rem', opacity: 0.5 }}>Health Profile</div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className={styles.tabContainer}>
            <button 
              className={`${styles.tabButton} ${activeTab === 'OVERVIEW' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('OVERVIEW')}
            >
              Health History
            </button>
            <button 
              className={`${styles.tabButton} ${activeTab === 'PROFILE' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('PROFILE')}
            >
              Your Profile
            </button>
            <button 
              className={`${styles.tabButton} ${activeTab === 'SETTINGS' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('SETTINGS')}
            >
              Preferences
            </button>
          </div>

          {/* Tab Content Rendering */}
          <div className={styles.tabContentWrapper}>
            {activeTab === 'OVERVIEW' && <OverviewTab />}
            {activeTab === 'PROFILE' && <ProfileTab />}
            {activeTab === 'SETTINGS' && <SettingsTab />}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
