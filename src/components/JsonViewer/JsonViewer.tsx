import React from 'react';
import type { JsonData } from '../../types';
import styles from './styles.module.scss';

interface JsonViewerProps {
  data: JsonData | null;
}

const JsonViewer: React.FC<JsonViewerProps> = ({ data }) => {
  if (!data || !data.tipos || !Array.isArray(data.tipos)) {
    return (
      <div className={styles.card}>
        <div className={styles.header}>
          <h3 className={styles.header__title}>Visualização dos Dados</h3>
        </div>
        <div className={styles.emptyState}>
          <p>Nenhum dado disponível para visualização</p>
        </div>
      </div>
    );
  }

  const totalCategorias = data.tipos.reduce((acc, tipo) => 
    acc + (tipo.categorias?.length || 0), 0
  );

  const totalExames = data.tipos.reduce((acc, tipo) => 
    acc + (tipo.categorias?.reduce((catAcc, cat) => 
      catAcc + (cat.exames?.length || 0), 0) || 0), 0
  );

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.header__title}>Visualização dos Dados</h3>
        <div className={styles.header__info}>
          <span className={styles.header__text}>
            {data.tipos.length} tipo(s) • {totalCategorias} categorias
          </span>
        </div>
      </div>

      <div className={styles.content}>
        {data.tipos.map((tipo, tipoIndex) => (
          <div key={tipoIndex} className={styles.tipoSection}>
            <h4 className={styles.tipoTitle}>
              {tipo.tipo || 'Tipo não definido'}
            </h4>
            <span className={styles.tipoSubtitle}>
              {tipo.categorias?.length || 0} categorias
            </span>

            <div className={styles.categoriasList}>
              {tipo.categorias?.map((categoria, catIndex) => (
                <div key={catIndex} className={styles.categoriaItem}>
                  <h5 className={styles.categoriaTitle}>
                    {categoria.categoria || 'Categoria não definida'}
                  </h5>
                  <span className={styles.categoriaSubtitle}>
                    {categoria.exames?.length || 0} exames
                  </span>

                  {categoria.exames && categoria.exames.length > 0 && (
                    <div className={styles.examesList}>
                      {categoria.exames.map((exame, exameIndex) => (
                        <div key={exameIndex} className={styles.exameItem}>
                          <span className={styles.exameServico}>
                            {exame.servico || 'Serviço não definido'}
                          </span>
                          <span className={styles.exameValor}>
                            R$ {exame.valor?.toFixed(2) || '0.00'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Tipos:</span>
            <span className={styles.statValue}>{data.tipos.length}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Categorias:</span>
            <span className={styles.statValue}>{totalCategorias}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Exames:</span>
            <span className={styles.statValue}>{totalExames}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JsonViewer;