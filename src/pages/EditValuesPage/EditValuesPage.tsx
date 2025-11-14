import React, { useState, useEffect } from 'react';
import { Search, Edit3, Save, X, Loader,  Filter } from 'lucide-react';
import { 
  collection, 
  getDocs, 
  updateDoc, 
  doc
} from 'firebase/firestore';
import { db } from '../../services/firebase';
import styles from './styles.module.scss';

interface Servico {
  servico: string;
  valor: number;
}

interface Categoria {
  categoria: string;
  exames: Servico[];
}

interface ExameFirebase {
  categorias: Categoria[];
  tipo: string;
  createdAt?: any;
  totalCategorias?: number;
}

interface ExameComId extends ExameFirebase {
  id: string;
}

interface ResultadoBusca {
  exame: ExameComId;
  categoria: Categoria;
  servico: Servico;
  categoriaIndex: number;
  servicoIndex: number;
}

const sinônimos: Record<string, string[]> = {
  'nutri': ['nutricionista', 'nutrição'],
  'nutricionista': ['nutri', 'nutrição', 'alimentação'],
  'medico': ['médico', 'medicina', 'clínico', 'doutor', 'clinico'],
  'médico': ['medico', 'medicina', 'clínico', 'doutor'],
  'clinico': ['medico', 'médico', 'clínica'],
  'dentista': ['odontologia', 'dental', 'odontólogo'],
  'psicologo': ['psicólogo', 'psicologia', 'terapia'],
  'psicólogo': ['psicologo', 'psicologia', 'terapia'],
  'fisio': ['fisioterapia', 'fisioterapeuta'],
  'fisioterapeuta': ['fisio', 'fisioterapia'],
  'personal': ['personal trainer', 'treinador', 'academia'],
  'academia': ['personal', 'personal trainer', 'treinador'],
  'pediatra': ['pediatria', 'criança', 'infantil'],
  'pediatria': ['pediatra', 'criança', 'infantil'],
  'consulta': ['atendimento', 'visita', 'consultório'],
  'minha saude': ['saúde', 'clínica', 'hospital'],
  'saude': ['minha saude', 'saúde', 'clínica']
};

const EditValuesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultados, setResultados] = useState<ResultadoBusca[]>([]);
  const [editingItem, setEditingItem] = useState<{
    resultadoIndex: number;
  } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const buscaInteligenteFirebase = async (termo: string) => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'exames'));
      const todosDocumentos: ExameComId[] = [];
      
      querySnapshot.forEach(doc => {
        const data = doc.data() as ExameFirebase;
        todosDocumentos.push({
          ...data,
          id: doc.id
        });
      });
      
      const termoLower = termo.toLowerCase();
      const resultadosFiltrados: ResultadoBusca[] = [];
      
      todosDocumentos.forEach(exame => {
        const tipoLower = exame.tipo?.toLowerCase() || '';
        
        const tipoMatch = tipoLower.includes(termoLower) || 
                         verificarSinonimos(tipoLower, termoLower);
        
        exame.categorias.forEach((categoria, categoriaIndex) => {
          categoria.exames.forEach((servico, servicoIndex) => {
            const servicoLower = servico.servico.toLowerCase();
            const categoriaLower = categoria.categoria.toLowerCase();
            
            const servicoMatch = servicoLower.includes(termoLower);
            const categoriaMatch = categoriaLower.includes(termoLower);
            const sinonimoMatch = verificarSinonimos(servicoLower, termoLower) || 
                                 verificarSinonimos(categoriaLower, termoLower);
            
            if (tipoMatch || servicoMatch || categoriaMatch || sinonimoMatch) {
              resultadosFiltrados.push({
                exame,
                categoria,
                servico,
                categoriaIndex,
                servicoIndex
              });
            }
          });
        });
      });
      
      console.log('Itens específicos encontrados:', resultadosFiltrados.length);
      
      setResultados(resultadosFiltrados);
      
      if (resultadosFiltrados.length === 0) {
        const sugestoes = gerarSugestoes(termo);
        setSuggestions(sugestoes);
      } else {
        setSuggestions([]);
      }
      
    } catch (error) {
      console.error('Erro na busca inteligente:', error);
      alert('Erro ao buscar dados do Firebase');
    } finally {
      setLoading(false);
    }
  };
  const verificarSinonimos = (texto: string, termo: string): boolean => {
    if (sinônimos[termo]) {
      return sinônimos[termo].some(sinonimo => 
        texto.includes(sinonimo)
      );
    }
    
    for (const [chave, sinonimosLista] of Object.entries(sinônimos)) {
      if (sinonimosLista.includes(termo) && texto.includes(chave)) {
        return true;
      }
    }
    
    return false;
  };

  const gerarSugestoes = (termo: string): string[] => {
    if (!termo.trim()) return [];
    
    const termoLower = termo.toLowerCase();
    const sugestoes: string[] = [];
    
    if (sinônimos[termoLower]) {
      sugestoes.push(...sinônimos[termoLower]);
    }
    
    Object.keys(sinônimos).forEach(chave => {
      if (chave.includes(termoLower) || termoLower.includes(chave)) {
        if (!sugestoes.includes(chave)) {
          sugestoes.push(chave);
        }
      }
    });
    
    return sugestoes.slice(0, 5);
  };

  useEffect(() => {
    if (!searchTerm.trim()) {
      setResultados([]);
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      buscaInteligenteFirebase(searchTerm.trim());
    }, 800);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const usarSugestao = (sugestao: string) => {
    setSearchTerm(sugestao);
    setSuggestions([]);
  };

  const startEditing = (resultadoIndex: number) => {
    const resultado = resultados[resultadoIndex];
    if (resultado) {
      setEditingItem({ resultadoIndex });
      setEditValue(resultado.servico.valor.toString());
    }
  };

  const cancelEditing = () => {
    setEditingItem(null);
    setEditValue('');
  };

  const saveEdit = async () => {
    if (!editingItem || !resultados.length) return;

    const newValue = parseFloat(editValue);
    if (isNaN(newValue) || newValue < 0) {
      alert('Valor inválido');
      return;
    }

    setLoading(true);
    try {
      const resultadoIndex = editingItem.resultadoIndex;
      const resultado = resultados[resultadoIndex];
      
      if (!resultado.exame.id) {
        throw new Error('ID do documento não encontrado');
      }

      const updatedCategorias = [...resultado.exame.categorias];
      updatedCategorias[resultado.categoriaIndex].exames[resultado.servicoIndex].valor = newValue;
      const docRef = doc(db, 'exames', resultado.exame.id);
      await updateDoc(docRef, {
        categorias: updatedCategorias
      });

      const updatedResultados = [...resultados];
      updatedResultados[resultadoIndex].servico.valor = newValue;
      setResultados(updatedResultados);
      
      alert('Valor atualizado com sucesso!');
      setEditingItem(null);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar alteração no Firebase');
    } finally {
      setLoading(false);
    }
  };





  const resultadosAgrupados = resultados.reduce((grupos, resultado) => {
    const docId = resultado.exame.id;
    if (!grupos[docId]) {
      grupos[docId] = [];
    }
    grupos[docId].push(resultado);
    return grupos;
  }, {} as Record<string, ResultadoBusca[]>);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <Filter size={32} />
        </div>
        <h1>Busca Filtrada - Firebase</h1>
        <p>Busque e veja apenas os itens específicos encontrados</p>
      </div>

      <div className={styles.searchContainer}>
        <div className={styles.searchInput}>
          <Search className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Ex: minha saude, clinico, pediatria, consulta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchField}
          />
        </div>
        
        {suggestions.length > 0 && (
          <div className={styles.suggestions}>
            <p>💡 Tente pesquisar por:</p>
            <div className={styles.suggestionList}>
              {suggestions.map((sugestao, index) => (
                <button
                  key={index}
                  onClick={() => usarSugestao(sugestao)}
                  className={styles.suggestionItem}
                >
                  {sugestao}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {searchTerm && !loading && (
          <div className={styles.searchHint}>
            🔍 Buscando itens específicos para: "{searchTerm}"
          </div>
        )}
      </div>
      {loading && (
        <div className={styles.loading}>
          <Loader className={styles.spinner} />
          <span>Filtrando itens no Firebase...</span>
        </div>
      )}
      {resultados.length > 0 && !loading && (
        <div className={styles.resultsContainer}>
          <div className={styles.resultsHeader}>
            <h2>
              {resultados.length === 1 ? '1 item encontrado' : `${resultados.length} itens encontrados`}
              <span className={styles.matchInfo}> (filtrado)</span>
            </h2>
            <div className={styles.firebaseInfo}>
              <span>Documentos: {Object.keys(resultadosAgrupados).length}</span>
            </div>
          </div>

          {Object.entries(resultadosAgrupados).map(([docId, itensDoc]) => (
            <div key={docId} className={styles.documentoCard}>
              <div className={styles.documentoHeader}>
                <div className={styles.documentoInfo}>
                  <h3 className={styles.documentoTitle}>
                    {itensDoc[0].exame.tipo || 'Sem tipo'}
                  </h3>
               
                </div>
                <div className={styles.documentoCount}>
                  {itensDoc.length} {itensDoc.length === 1 ? 'item' : 'itens'} encontrado(s)
                </div>
              </div>

              <div className={styles.itensList}>
                {itensDoc.map((resultado) => {
                  const indexGlobal = resultados.findIndex(r => 
                    r.exame.id === docId && 
                    r.categoriaIndex === resultado.categoriaIndex && 
                    r.servicoIndex === resultado.servicoIndex
                  );

                  return (
                    <div key={`${resultado.categoriaIndex}-${resultado.servicoIndex}`} className={styles.itemCard}>
                      <div className={styles.itemInfo}>
                        <div className={styles.categoriaBadge}>
                          {resultado.categoria.categoria}
                        </div>
                        <span className={styles.servicoNome}>{resultado.servico.servico}</span>
                      </div>

                      <div className={styles.itemValue}>
                        {editingItem?.resultadoIndex === indexGlobal ? (
                          <div className={styles.editMode}>
                            <div className={styles.valueInputContainer}>
                              <span className={styles.currency}>R$</span>
                              <input
                                type="number"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className={styles.valueInput}
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                              />
                            </div>
                            <div className={styles.editActions}>
                              <button onClick={saveEdit} className={styles.saveBtn}>
                                <Save size={16} />
                                Salvar
                              </button>
                              <button onClick={cancelEditing} className={styles.cancelBtn}>
                                <X size={16} />
                                Cancelar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className={styles.viewMode}>
                            <span className={styles.value}>
                              R$ {resultado.servico.valor.toFixed(2)}
                            </span>
                            <button 
                              onClick={() => startEditing(indexGlobal)}
                              className={styles.editBtn}
                              title="Editar valor"
                            >
                              <Edit3 size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
      {searchTerm && resultados.length === 0 && !loading && suggestions.length === 0 && (
        <div className={styles.noResults}>
          <p>Nenhum item encontrado para "{searchTerm}"</p>
          <small>Tente: minha saude, clinico, pediatria, consulta, nutri</small>
        </div>
      )}
    </div>
  );
};

export default EditValuesPage;