import React, { useState } from 'react';
import JsonUploader from '../../components/JsonUploader/jsonUploader';
import JsonViewer from '../../components/JsonViewer/JsonViewer';
import FirebaseManager from '../../components/FirebaseManager/FirebaseManager';
import type { JsonData } from '../../types';
import styles from './styles.module.scss';

const UploadPage: React.FC = () => {
  const [jsonData, setJsonData] = useState<JsonData | null>(null);
  const [, setUploadComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleJsonLoad = (data: any) => {
    try {
      setError(null);
      
      let formattedData: any;
      
      if (data.tipos && Array.isArray(data.tipos)) {
        formattedData = data;
      } else if (data.tipo && data.categorias) {
        formattedData = {
          tipos: [{
            tipo: data.tipo,
            categorias: data.categorias || [],
            id: undefined
          }]
        };
      } else {
        throw new Error('Formato de JSON não reconhecido. Esperado: { "tipo": "...", "categorias": [...] }');
      }

      if (!formattedData.tipos || formattedData.tipos.length === 0) {
        throw new Error('Nenhum tipo encontrado no JSON');
      }

      setJsonData(formattedData as JsonData);
      setUploadComplete(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar JSON');
      setJsonData(null);
    }
  };

  const handleUploadComplete = () => {
    setUploadComplete(true);
  };

  const handleReset = () => {
    setJsonData(null);
    setUploadComplete(false);
    setError(null);
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.header__title}>
            Upload de Dados
          </h1>
          <p className={styles.header__subtitle}>
            Faça upload do arquivo JSON e envie para o Firebase
          </p>
        </div>

        <div className={styles.content}>
          {error && (
            <div className={styles.errorAlert}>
              <p>{error}</p>
              <button onClick={handleReset} className={styles.button}>
                Tentar Novamente
              </button>
            </div>
          )}

          {!jsonData && !error ? (
            <JsonUploader onJsonLoad={handleJsonLoad} />
          ) : (
            <>
              <div className={styles.grid}>
                <JsonViewer data={jsonData} />
                <FirebaseManager 
                  data={jsonData!} 
                  onUploadComplete={handleUploadComplete}
                />
              </div>
              
              <div className={styles.actions}>
                <button
                  onClick={handleReset}
                  className={`${styles.button} ${styles['button--secondary']}`}
                >
                  Fazer Novo Upload
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadPage;