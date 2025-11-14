import React from 'react';
import { Loader } from 'lucide-react';
import styles from './styles.module.scss';

const LoadingSpinner: React.FC = () => {
  return (
    <div className={styles.container}>
      <div className={styles.spinner}>
        <Loader size={32} />
      </div>
      <p>Carregando...</p>
    </div>
  );
};

export default LoadingSpinner;