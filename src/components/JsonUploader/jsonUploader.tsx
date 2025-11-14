import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import type { JsonData } from '../../types';
import styles from './styles.module.scss';

interface JsonUploaderProps {
  onJsonLoad: (data: JsonData) => void;
}

const JsonUploader: React.FC<JsonUploaderProps> = ({ onJsonLoad }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>('');
  const [isValid, setIsValid] = useState<boolean>(false);

  const validateJson = (data: any): { isValid: boolean; error?: string } => {
    console.log('Validando JSON:', data);
    
    if (typeof data !== 'object' || data === null) {
      return { isValid: false, error: 'JSON deve ser um objeto' };
    }

    if (!data.tipo) {
      return { isValid: false, error: 'Campo "tipo" é obrigatório' };
    }

    if (typeof data.tipo !== 'string') {
      return { isValid: false, error: 'Campo "tipo" deve ser uma string' };
    }

    if (!data.categorias) {
      return { isValid: false, error: 'Campo "categorias" é obrigatório' };
    }

    if (!Array.isArray(data.categorias)) {
      return { isValid: false, error: 'Campo "categorias" deve ser um array' };
    }

    for (let i = 0; i < data.categorias.length; i++) {
      const categoria = data.categorias[i];
      
      if (!categoria.categoria) {
        return { isValid: false, error: `Categoria ${i + 1} está sem o campo "categoria"` };
      }

      if (typeof categoria.categoria !== 'string') {
        return { isValid: false, error: `Campo "categoria" na posição ${i + 1} deve ser uma string` };
      }

      if (!categoria.exames) {
        return { isValid: false, error: `Categoria "${categoria.categoria}" está sem o campo "exames"` };
      }

      if (!Array.isArray(categoria.exames)) {
        return { isValid: false, error: `Campo "exames" na categoria "${categoria.categoria}" deve ser um array` };
      }

      for (let j = 0; j < categoria.exames.length; j++) {
        const exame = categoria.exames[j];
        
        if (!exame.servico) {
          return { isValid: false, error: `Exame ${j + 1} na categoria "${categoria.categoria}" está sem o campo "servico"` };
        }

        if (typeof exame.servico !== 'string') {
          return { isValid: false, error: `Campo "servico" no exame ${j + 1} da categoria "${categoria.categoria}" deve ser uma string` };
        }

        if (exame.valor === undefined || exame.valor === null) {
          return { isValid: false, error: `Exame "${exame.servico}" está sem o campo "valor"` };
        }

        if (typeof exame.valor !== 'number') {
          return { isValid: false, error: `Campo "valor" no exame "${exame.servico}" deve ser um número` };
        }

        if (exame.valor < 0) {
          return { isValid: false, error: `Valor do exame "${exame.servico}" não pode ser negativo` };
        }
      }
    }

    return { isValid: true };
  };

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        console.log('Conteúdo do arquivo:', content); 
        
        const jsonData = JSON.parse(content);
        console.log('JSON parseado:', jsonData); 
        
        const validation = validateJson(jsonData);
        console.log('Resultado da validação:', validation);
        
        if (validation.isValid) {
          setError('');
          setIsValid(true);
          onJsonLoad(jsonData);
        } else {
          throw new Error(validation.error || 'Estrutura JSON inválida');
        }
      } catch (err) {
        console.error('Erro detalhado:', err);
        setError(err instanceof Error ? err.message : 'Erro ao processar arquivo');
        setIsValid(false);
      }
    };
    
    reader.onerror = () => {
      setError('Erro ao ler o arquivo');
      setIsValid(false);
    };
    
    reader.readAsText(file);
  }, [onJsonLoad]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type === 'application/json') {
      handleFile(files[0]);
    } else {
      setError('Por favor, selecione um arquivo JSON válido.');
    }
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.header__icon}>
          <Upload />
        </div>
        <h2 className={styles.header__title}>Upload de Dados JSON</h2>
        <p className={styles.header__description}>
          Faça upload do arquivo JSON com a estrutura de serviços e valores
        </p>
      </div>

      <div
        className={`${styles.dropzone} ${isDragging ? styles['dropzone--dragging'] : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <FileText className={styles.dropzone__icon} />
        
        <div className={styles.dropzone__content}>
          <label htmlFor="file-upload" className={styles.dropzone__button}>
            Selecionar Arquivo
            <input
              id="file-upload"
              name="file-upload"
              type="file"
              accept=".json"
              className={styles.dropzone__buttonInput}
              onChange={handleFileInput}
            />
          </label>
          <p className={styles.dropzone__hint}>ou arraste e solte</p>
          <p className={`${styles.dropzone__hint} ${styles.dropzone__hintSmall}`}>
            JSON até 10MB
          </p>
        </div>
      </div>

      {error && (
        <div className={`${styles.alert} ${styles['alert--error']}`}>
          <AlertCircle className={`${styles.alert__icon} ${styles['alert__icon--error']}`} />
          <p className={`${styles.alert__message} ${styles['alert__message--error']}`}>
            {error}
          </p>
        </div>
      )}

      {isValid && (
        <div className={`${styles.alert} ${styles['alert--success']}`}>
          <CheckCircle className={`${styles.alert__icon} ${styles['alert__icon--success']}`} />
          <p className={`${styles.alert__message} ${styles['alert__message--success']}`}>
            Arquivo JSON válido! Pronto para enviar ao Firebase.
          </p>
        </div>
      )}
    </div>
  );
};

export default JsonUploader;