import Link from 'next/link';
import styles from './Footer.module.css';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerContainer}`}>
        <div className={styles.footerBrand}>
          <Link href="/" className={styles.logo}>
            <span className={styles.logoIcon}>◈</span>
            MediScan AI
          </Link>
          <p className={styles.description}>
            Professional medical clarity, simplified for everyone. 
            Clinical-grade AI diagnostic assistance.
          </p>
        </div>
        
        <div className={styles.footerLinksGroup}>
          <div className={styles.linksColumn}>
            <h4>Platform</h4>
            <Link href="/#features">Features</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/pricing">Pricing</Link>
          </div>
          <div className={styles.linksColumn}>
            <h4>Support</h4>
            <Link href="/help">Help Center</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
        </div>
      </div>
      <div className={styles.copyright}>
        <div className="container">
          © 2024 MediScan AI. HIPAA Compliant. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
