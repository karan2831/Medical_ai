'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/utils/supabase';
import styles from '../../app/dashboard/Dashboard.module.css';

export default function ProfileTab() {
  const { user, getDisplayName, refreshProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync local input with the display name when editing starts
  useEffect(() => {
    if (isEditing) {
      setFullName(getDisplayName());
    }
  }, [isEditing, getDisplayName]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      // Always get the latest authenticated user to avoid stale ID
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) throw new Error('Not authenticated. Please log in again.');

      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: authUser.id,
          full_name: fullName.trim(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' });

      if (error) throw error;

      await refreshProfile();
      setSaveSuccess(true);
      setIsEditing(false);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error saving profile:', err);
      setSaveError(err.message || 'Failed to save. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const displayName = getDisplayName();

  return (
    <div className={styles.tabContent}>
      <div className={styles.profileSection}>
        <div className="glass" style={{ padding: '32px', borderRadius: 'var(--radius-lg)', marginBottom: '32px' }}>
          <div style={{ display: 'flex', gap: '32px', alignItems: 'center', marginBottom: '32px' }}>
            <div style={{ 
              width: '100px', 
              height: '100px', 
              borderRadius: '50%', 
              backgroundColor: 'var(--primary-container)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              color: 'var(--primary)'
            }}>
              {displayName?.[0]?.toUpperCase() || 'U'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  {isEditing ? (
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <input 
                        type="text" 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="glass"
                        style={{ 
                          fontSize: '1.5rem', 
                          fontWeight: 700, 
                          padding: '8px 16px', 
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--primary)',
                          width: '100%',
                          maxWidth: '400px',
                          color: 'var(--on-surface)'
                        }}
                      />
                    </div>
                  ) : (
                    <h2 style={{ marginBottom: '4px' }}>{displayName}</h2>
                  )}
                  <p style={{ opacity: 0.6, fontSize: '0.95rem' }}>Personal Patient Account</p>
                </div>
                
                {!isEditing ? (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="secondary-button"
                    style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                  >
                    Edit Name
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={handleSave}
                      className="primary-button"
                      disabled={isSaving}
                      style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                    >
                      {isSaving ? 'Saving...' : 'Save'}
                    </button>
                    <button 
                      onClick={handleCancel}
                      className="secondary-button"
                      style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className={styles.infoGrid}>
            <InfoField label="Public Identity" value={displayName} />
            <InfoField label="Primary Email" value={user?.email || 'user@example.com'} />
            <InfoField label="Member Since" value="April 2026" />
            <InfoField label="Account Status" value="Active & Secured" />
          </div>
        </div>

        {saveError && (
          <p style={{ color: 'var(--error)', fontSize: '0.85rem', fontWeight: 600, textAlign: 'center', marginBottom: '16px' }}>
            {saveError}
          </p>
        )}

        {saveSuccess && (
          <p style={{ color: 'var(--tertiary)', fontSize: '0.85rem', fontWeight: 600, textAlign: 'center', marginBottom: '16px' }}>
            ✓ Profile updated successfully
          </p>
        )}

        <p style={{ opacity: 0.5, fontSize: '0.85rem', textAlign: 'center' }}>
          Your clinical profiles are protected with end-to-end encryption.
        </p>
      </div>
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ 
        display: 'block', 
        fontSize: '0.75rem', 
        fontWeight: 700, 
        opacity: 0.5, 
        textTransform: 'uppercase',
        marginBottom: '6px'
      }}>
        {label}
      </label>
      <div style={{ 
        padding: '12px 16px', 
        backgroundColor: 'var(--surface-low)', 
        borderRadius: 'var(--radius-md)',
        fontSize: '0.95rem',
        fontWeight: 500,
        border: '1px solid var(--glass-border)'
      }}>
        {value}
      </div>
    </div>
  );
}
