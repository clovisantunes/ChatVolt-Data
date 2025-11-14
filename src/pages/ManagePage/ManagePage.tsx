import React, { useState, useEffect } from 'react';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import type { TipoExame } from '../../types';
import { Trash2, Eye, Database, AlertCircle } from 'lucide-react';
import styles from './styles.module.scss';

const ManagePage: React.FC = () => {
  const [tipos, setTipos] = useState<TipoExame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const loadData = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, 'exames'));
      const data = querySnapshot.docs.map(d => {
        const raw = d.data() as Partial<TipoExame>;

        return {
          id: d.id,
          tipo: raw.tipo ?? '',
          categorias: Array.isArray(raw.categorias)
            ? raw.categorias.map(cat => {
                const rawCat = cat as any;
                return {
                  ...(rawCat || {}),
                  exames: Array.isArray(rawCat?.exames)
                    ? rawCat.exames.map((ex: any) => ({
                        ...(ex || {}),
                        valor: typeof ex?.valor === 'number' ? ex.valor : Number(ex?.valor) || 0
                      }))
                    : []
                };
              })
            : []
        } as TipoExame;
      });
      
      setTipos(data);
      setError('');
    } catch (err) {
      setError('Erro ao carregar dados do Firebase');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este tipo de exame?')) {
      try {
        await deleteDoc(doc(db, 'exames', id));
        await loadData(); 
      } catch (err) {
        setError('Erro ao excluir documento');
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.loading}>
            <div className={styles.loading__spinner}></div>
            <p className={styles.loading__text}>Carregando dados...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.header__title}>
            Gerenciar Dados
          </h1>
          <p className={styles.header__subtitle}>
            Visualize e gerencie os dados armazenados no Firebase
          </p>
        </div>

        {error && (
          <div className={styles.alert}>
            <AlertCircle className={styles.alert__icon} />
            <p className={styles.alert__message}>{error}</p>
          </div>
        )}

        <div className={styles.grid}>
          {tipos.map((tipo) => (
            <div key={tipo.id} className={styles.card}>
              <div className={styles.card__header}>
                <div className={styles.card__info}>
                  <div className={styles.card__icon}>
                    <Database />
                  </div>
                  <div className={styles.card__details}>
                    <h3>{tipo.tipo}</h3>
                    <p>ID: {tipo.id ? `${String(tipo.id).substring(0, 8)}...` : 'N/A'}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (!tipo.id) return;
                    handleDelete(String(tipo.id));
                  }}
                  className={styles.card__delete}
                  title="Excluir"
                  disabled={!tipo.id}
                >
                  <Trash2 />
                </button>
              </div>

              <div className={styles.card__stats}>
                <div className={styles.card__stat}>
                  <span className={styles.card__statLabel}>Categorias:</span>
                  <span className={styles.card__statValue}>{tipo.categorias.length}</span>
                </div>
                
                <div className={styles.card__stat}>
                  <span className={styles.card__statLabel}>Total de Serviços:</span>
                  <span className={styles.card__statValue}>
                    {tipo.categorias.reduce((acc, cat) => acc + cat.exames.length, 0)}
                  </span>
                </div>

                <div className={styles.card__stat}>
                  <span className={styles.card__statLabel}>Valor Total:</span>
                  <span className={styles.card__statValue}>
                    R$ {tipo.categorias.reduce((acc, cat) => 
                      acc + cat.exames.reduce((catAcc, exame) => catAcc + exame.valor, 0), 0
                    ).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className={styles.card__footer}>
                <button className={styles.card__button}>
                  <Eye />
                  <span>Visualizar Detalhes</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {tipos.length === 0 && !loading && (
          <div className={styles.empty}>
            <Database className={styles.empty__icon} />
            <h3 className={styles.empty__title}>Nenhum dado encontrado</h3>
            <p className={styles.empty__message}>
              Faça upload de dados JSON na página de Upload para começar.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagePage;