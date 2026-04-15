import styles from '../../app/dashboard/Dashboard.module.css';

export default function SettingsTab() {
  return (
    <div className={styles.tabContent}>
      <div className={styles.profileSection}>
        <div className="glass" style={{ padding: '32px', borderRadius: 'var(--radius-lg)', marginBottom: '32px' }}>
          <h3 style={{ marginBottom: '24px' }}>Clinical Notifications</h3>
          <SettingRow 
            title="High-Risk Alerts" 
            desc="Receive immediate desktop notifications when AI detects critical severity in scans."
            checked={true}
          />
          <SettingRow 
            title="Daily Summary" 
            desc="Get a briefing of all processed scans at the end of every clinical shift."
            checked={false}
          />
          <SettingRow 
            title="Database Sync Alerts" 
            desc="Notify me when report history is successfully synchronized to the clinical vault."
            checked={true}
          />

          <h3 style={{ marginBottom: '24px', marginTop: '40px' }}>Security & Privacy</h3>
          <SettingRow 
            title="HIPAA Access Logging" 
            desc="Keep a detailed log of every clinical interaction for compliance purposes."
            checked={true}
          />
          <SettingRow 
            title="Biometric Verification" 
            desc="Require biometric check before accessing high-risk clinical insights."
            checked={false}
          />

          <h3 style={{ marginBottom: '24px', marginTop: '40px' }}>Appearance</h3>
          <SettingRow 
            title="High-Contrast Mode" 
            desc="Optimize clinical clarity for high-brightness viewing environments."
            checked={false}
          />
        </div>

        <button className="primary-button">Save Preferences</button>
      </div>
    </div>
  );
}

function SettingRow({ title, desc, checked }: { title: string; desc: string; checked: boolean }) {
  return (
    <div className={styles.settingRow}>
      <div>
        <div className={styles.settingLabel}>{title}</div>
        <p className={styles.settingDesc}>{desc}</p>
      </div>
      <div style={{ 
        width: '44px', 
        height: '24px', 
        backgroundColor: checked ? 'var(--primary)' : 'var(--surface-high)',
        borderRadius: '100px',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background-color 0.2s ease'
      }}>
        <div style={{ 
          width: '18px', 
          height: '18px', 
          backgroundColor: 'white', 
          borderRadius: '50%',
          position: 'absolute',
          top: '3px',
          left: checked ? '23px' : '3px',
          transition: 'left 0.2s ease'
        }} />
      </div>
    </div>
  );
}
