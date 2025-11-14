import React, { useState } from 'react';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { db } from '../../services/firebase';
import type { JsonData, TipoExame, Categoria } from '../../types';
import { Upload, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import styles from './styles.module.scss';

interface FirebaseManagerProps {
  data: JsonData;
  onUploadComplete: () => void;
}

interface UploadResult {
  success: boolean;
  message: string;
  details?: {
    tipos: number;
    categorias: number;
    exames: number;
  };
}

const FirebaseManager: React.FC<FirebaseManagerProps> = ({ data, onUploadComplete }) => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);

  const uploadToFirebase = async (): Promise<void> => {
    if (!data.tipos || !data.tipos.length) {
      setUploadResult({
        success: false,
        message: 'Nenhum dado para enviar.'
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadResult(null);

    try {
      const batch = writeBatch(db);
      
      // Calcular total de itens
      const totalItems = data.tipos.reduce((acc: number, tipo: TipoExame) => 
        acc + tipo.categorias.reduce((catAcc: number, cat: Categoria) => 
          catAcc + cat.exames.length, 0), 0
      );
      
      let processedItems = 0;

      // Upload cada tipo como um documento separado na coleção 'exames'
      for (const tipo of data.tipos) {
        const tipoRef = doc(collection(db, 'exames'));
        
        batch.set(tipoRef, {
          tipo: tipo.tipo,
          categorias: tipo.categorias,
          createdAt: new Date(),
          updatedAt: new Date(),
          totalCategorias: tipo.categorias.length,
          totalExames: tipo.categorias.reduce((acc: number, cat: Categoria) => 
            acc + cat.exames.length, 0
          )
        });

        // Atualizar progresso
        processedItems += tipo.categorias.reduce((acc: number, cat: Categoria) => 
          acc + cat.exames.length, 0
        );
        setUploadProgress((processedItems / totalItems) * 100);
      }

      await batch.commit();

      setUploadResult({
        success: true,
        message: `Dados enviados com sucesso! ${data.tipos.length} tipos de exame foram salvos.`,
        details: {
          tipos: data.tipos.length,
          categorias: data.tipos.reduce((acc: number, tipo: TipoExame) => 
            acc + tipo.categorias.length, 0
          ),
          exames: totalItems
        }
      });

      onUploadComplete();
    } catch (error) {
      console.error('Erro ao enviar dados:', error);
      setUploadResult({
        success: false,
        message: `Erro ao enviar dados: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.header__title}>Envio para Firebase</h3>
        <div className={styles.header__info}>
          <Upload className={styles.header__icon} />
          <span className={styles.header__text}>Firestore</span>
        </div>
      </div>

      <div className={styles.spaceY4}>
        <div className={`${styles.alert} ${styles['alert--info']}`}>
          <div className={styles.alert__content}>
            <CheckCircle className={`${styles.alert__icon} ${styles['alert__icon--info']}`} />
            <div>
              <p className={`${styles.alert__text__title} ${styles['alert__text__title--info']}`}>
                Pronto para enviar
              </p>
              <p className={`${styles.alert__text__description} ${styles['alert__text__description--info']}`}>
                {data.tipos?.length || 0} tipos de exame serão enviados para o Firebase Firestore.
              </p>
            </div>
          </div>
        </div>

        {isUploading && (
          <div className={styles.spaceY4}>
            <div className={styles.progress__info}>
              <span>Enviando dados...</span>
              <span>{Math.round(uploadProgress)}%</span>
            </div>
            <div className={styles.progress__bar}>
              <div
                className={styles.progress__fill}
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <div className={styles.progress__loading}>
              <Loader className={styles.progress__loadingIcon} />
              <span>Processando...</span>
            </div>
          </div>
        )}

        {uploadResult && (
          <div className={`${styles.alert} ${uploadResult.success ? styles['alert--success'] : styles['alert--error']}`}>
            <div className={styles.alert__content}>
              {uploadResult.success ? (
                <CheckCircle className={`${styles.alert__icon} ${styles['alert__icon--success']}`} />
              ) : (
                <AlertCircle className={`${styles.alert__icon} ${styles['alert__icon--error']}`} />
              )}
              <div>
                <p className={`${styles.alert__text__title} ${uploadResult.success ? styles['alert__text__title--success'] : styles['alert__text__title--error']}`}>
                  {uploadResult.message}
                </p>
                {uploadResult.details && (
                  <div className={styles.alert__details}>
                    <p>Tipos: {uploadResult.details.tipos}</p>
                    <p>Categorias: {uploadResult.details.categorias}</p>
                    <p>Exames: {uploadResult.details.exames}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

<button
  onClick={uploadToFirebase}
  disabled={isUploading || !data.tipos?.length || uploadResult?.success}
  className={styles.button}
>
  {isUploading ? 'Enviando...' : 'Enviar para Firebase'}
</button>
      </div>
    </div>
  );
};

export default FirebaseManager;