import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Upload, Database, Edit3 } from 'lucide-react';
import styles from './styles.module.scss'
import { LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Header: React.FC = () => {
  const [scrolled, setScrolled] = React.useState(false);
  const location = useLocation();
  React.useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      setScrolled(isScrolled);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActiveLink = (path: string) => {
    return location.pathname === path;
  };
  const { user, logout } = useAuth();

  return (
    <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ''}`}>
      <div className={styles.header__container}>
        <div className={styles.header__brand}>
          <div className={styles.header__logo}>
            <Database size={24} />
          </div>
          <div className={styles.header__brandContent}>
            <h1 className={styles.header__title}>ChatVolt Data Manager</h1>
            <p className={styles.header__subtitle}>Gerenciador de Dados para IA</p>
          </div>
        </div>
        
        <nav className={styles.header__nav}>
          <Link 
            to="/" 
            className={`${styles.header__navLink} ${isActiveLink('/') ? styles.header__navLinkActive : ''}`}
          >
            <Upload className={styles.header__navIcon} />
            <span>Upload</span>
          </Link>
          <Link 
            to="/manage" 
            className={`${styles.header__navLink} ${isActiveLink('/manage') ? styles.header__navLinkActive : ''}`}
          >
            <Database className={styles.header__navIcon} />
            <span>Gerenciar</span>
          </Link>
          <Link 
            to="/edit" 
            className={`${styles.header__navLink} ${isActiveLink('/edit') ? styles.header__navLinkActive : ''}`}
          >
            <Edit3 className={styles.header__navIcon} />
            <span>Editar</span>
          </Link>
           {user && (
    <button 
      onClick={logout}
      className={styles.header__navLink}
      title="Sair"
    >
      <LogOut className={styles.header__navIcon} />
      <span>Sair</span>
    </button>
  )}
        </nav>
      </div>
    </header>
  );
};

export default Header;