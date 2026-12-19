import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
  DeviceEventEmitter,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { ordemService } from '../../services/ordem.service';
import { OrdemServico } from '../../types/ordem.types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '../../services/supabase';
import {
  EVENTO_ORDENS_ATUALIZADAS,
} from '../../utils/helpers/eventos';
import OficinaLogo from '../../assets/images/oficina-logo.png';

export default function ListaOrdensScreen() {
  const navigation = useNavigation<any>();
  const [ordens, setOrdens] = useState<OrdemServico[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const consultaAtual = useRef(0);
  const [diagnostico, setDiagnostico] = useState('Aguardando atualização...');

  const carregarOrdens = useCallback(async (mostrarLoading = false) => {
    setDiagnostico('Iniciando consulta...');
    const numeroConsulta = ++consultaAtual.current;

    const dados = await ordemService.listar({
      tipo: 'ordem_servico',
      status: 'aberto',
    });

    if (mostrarLoading) {
      setLoading(true);
    }

    try {
      const dados = await ordemService.listar();
      setDiagnostico(`Consulta concluída. Ordens encontradas: ${dados.length}`);

      if (numeroConsulta !== consultaAtual.current) {
        return;
      }

      setOrdens(dados);
    } catch (error) {
      setDiagnostico(`ERRO: ${String(error)}`);

      if (numeroConsulta === consultaAtual.current) {
        console.error('Erro ao carregar ordens:', error);
        Alert.alert('Erro', 'Não foi possível carregar as ordens de serviço.');
      }
    } finally {
      if (numeroConsulta === consultaAtual.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  // Recarrega quando a tela ganha foco
    useFocusEffect(
      useCallback(() => {
        console.log('LISTA RECEBEU FOCO');
        carregarOrdens(true);

        return () => {
          consultaAtual.current += 1;
        };
      }, [carregarOrdens]),
    );

    // Recarrega quando o formulário avisa que salvou
    useEffect(() => {
      const sub = DeviceEventEmitter.addListener(
        EVENTO_ORDENS_ATUALIZADAS,
        () => {
          console.log('EVENTO: ordens atualizadas');
          carregarOrdens(false);
        },
      );

      return () => sub.remove();
    }, [carregarOrdens]);

    const onRefresh = () => {
      setRefreshing(true);
      carregarOrdens(false);
    };

  const [excluindoId, setExcluindoId] = useState<string | null>(null);

  const confirmarExclusao = (ordem: OrdemServico) => {
    if (!ordem.id) return;

    const numero = ordem.numero?.toString().padStart(4, '0') ?? '????';

    Alert.alert(
      'Excluir ordem',
      `Deseja realmente excluir a OS #${numero} de ${ordem.cliente_nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => excluirOrdem(ordem.id!),
        },
      ],
    );
  };

  const excluirOrdem = async (id: string) => {
    try {
      setExcluindoId(id);
      await ordemService.excluir(id);
      setOrdens((atual) => {
        const novas = atual.filter((o) => o.id !== id);
        setDiagnostico(`Consulta concluída. Ordens encontradas: ${novas.length}`);
        return novas;
      });
      Alert.alert('Sucesso', 'Ordem excluída com sucesso.');
    } catch (error) {
      console.error('Erro ao excluir ordem:', error);
      Alert.alert('Erro', 'Não foi possível excluir a ordem de serviço.');
    } finally {
      setExcluindoId(null);
    }
  };

  const [imprimindoId, setImprimindoId] = useState<string | null>(null);

  const imprimirOrdemLista = (ordem: OrdemServico) => {
    navigation.navigate('ImprimirOrdem', { ordem });
  };

  const [alterandoStatusId, setAlterandoStatusId] = useState<string | null>(null);

  const alternarStatus = async (ordem: OrdemServico) => {
    if (!ordem.id) return;

    const novoStatus = ordem.status === 'finalizado' ? 'aberto' : 'finalizado';
    const label = novoStatus === 'finalizado' ? 'Finalizado' : 'Aberto';

    Alert.alert(
      'Alterar status',
      `Marcar OS #${ordem.numero?.toString().padStart(4, '0')} como ${label}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              setAlterandoStatusId(ordem.id!);
              await ordemService.atualizar(ordem.id!, { status: novoStatus });

              setOrdens((atual) =>
                atual.map((o) =>
                  o.id === ordem.id ? { ...o, status: novoStatus } : o,
                ),
              );
            } catch (error) {
              console.error('Erro ao alterar status:', error);
              Alert.alert('Erro', 'Não foi possível alterar o status.');
            } finally {
              setAlterandoStatusId(null);
            }
          },
        },
      ],
    );
  };

  const formatarData = (data: string) => {
    try {
      return format(new Date(data), 'dd/MM/yyyy', { locale: ptBR });
    } catch {
      return data;
    }
  };

  const formatarMoeda = (valor: number) => {
    return valor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#8B0000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Ordens de Serviço</Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-end' }}>
          <TouchableOpacity
            style={styles.botaoSecundario}
            onPress={() => navigation.navigate('ListaOrcamentos')}
          >
            <Text style={styles.botaoSecundarioTexto}>Orçamentos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoSecundario}
            onPress={() => navigation.navigate('ListaFinalizadas')}
          >
            <Text style={styles.botaoSecundarioTexto}>Finalizadas</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.botaoAtualizar}
            onPress={onRefresh}
            disabled={refreshing}
          >
            <Text style={styles.botaoAtualizarTexto}>
              {refreshing ? 'Atualizando...' : '↻ Atualizar'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoNovo}
            onPress={() => navigation.navigate('FormularioOrdem')}
          >
            <Text style={styles.botaoNovoTexto}>+ Nova OS</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={{
        padding: 10,
        backgroundColor: '#FFF3CD',
        color: '#333',
        fontSize: 13,
      }}>
        {diagnostico}
      </Text>

      <FlatList
        data={ordens}
        keyExtractor={(item) => item.id!}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Nenhuma ordem de serviço encontrada</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.numero}>
                OS #{item.numero?.toString().padStart(4, '0')}
              </Text>

              <View style={styles.cardHeaderDireita}>
                <TouchableOpacity
                  style={styles.botaoImprimir}
                  onPress={() => imprimirOrdemLista(item)}
                  disabled={imprimindoId === item.id}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  {imprimindoId === item.id ? (
                    <ActivityIndicator size="small" color="#555" />
                  ) : (
                    <Text style={styles.botaoImprimirTexto}>🖨</Text>
                  )}
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.botaoExcluir}
                  onPress={() => confirmarExclusao(item)}
                  disabled={excluindoId === item.id}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  {excluindoId === item.id ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.botaoExcluirTexto}>🗑</Text>
                  )}
                </TouchableOpacity>

                <View style={styles.statusColuna}>
                  <View
                    style={[
                      styles.badge,
                      item.status === 'finalizado'
                        ? styles.badgeFinalizado
                        : styles.badgeAberto,
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        item.status === 'finalizado' && styles.badgeTextFinalizado,
                      ]}
                    >
                      {item.status === 'finalizado' ? 'Finalizado' : 'Aberto'}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.botaoStatus,
                      item.status === 'finalizado'
                        ? styles.botaoStatusReabrir
                        : styles.botaoStatusFinalizar,
                    ]}
                    onPress={() => alternarStatus(item)}
                    disabled={alterandoStatusId === item.id}
                  >
                    {alterandoStatusId === item.id ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.botaoStatusTexto}>
                        {item.status === 'finalizado' ? 'Reabrir' : 'Finalizar'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            
            {/* Área clicável para editar */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() =>
                navigation.navigate('FormularioOrdem', { ordemId: item.id })
              }
            >
              <Text style={styles.cliente}>{item.cliente_nome}</Text>
              <Text style={styles.veiculo}>
                {item.veiculo_marca} {item.veiculo_modelo} — {item.veiculo_placa}
              </Text>

              <View style={styles.logoOrdemContainer}>
                <Image
                  source={OficinaLogo}
                  style={styles.logoOrdem}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.data}>{formatarData(item.data)}</Text>
                <Text style={styles.total}>{formatarMoeda(item.valor_total)}</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  titulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  botaoNovo: {
    backgroundColor: '#8B0000',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  botaoAtualizar: {
    backgroundColor: '#555',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    justifyContent: 'center',
  },

  botaoAtualizarTexto: {
    color: '#fff',
    fontWeight: '600',
  },
  botaoNovoTexto: {
    color: '#fff',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 0,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusColuna: {
    alignItems: 'flex-end',
    gap: 6,
  },
  botaoStatus: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    minWidth: 88,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoStatusFinalizar: {
    backgroundColor: '#C0392B', // vermelho → vai para finalizado
  },
  botaoStatusReabrir: {
    backgroundColor: '#28A745', // verde → volta para aberto
  },
  botaoStatusTexto: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  cardHeaderDireita: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  botaoExcluir: {
    //backgroundColor: '#dd1600',
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoExcluirTexto: {
    fontSize: 16,
    color: '#fff',
  },
  acoesBotoes: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 4,
},
  botaoImprimir: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoImprimirTexto: {
    fontSize: 16,
  },
  numero: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B0000',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeOrcamento: {
    backgroundColor: '#FFF3CD',
  },
  badgeOS: {
    backgroundColor: '#D4EDDA',
  },
  cliente: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  veiculo: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  data: {
    fontSize: 13,
    color: '#888',
  },
  total: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#8B0000',
  },
  empty: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#999',
    fontSize: 16,
  },
  badgeAberto: {
  backgroundColor: '#D4EDDA', // verde claro
  },
  badgeFinalizado: {
    backgroundColor: '#F8D7DA', // vermelho claro
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#155724', // texto do aberto
  },
  logoOrdemContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 8,
  },

  logoOrdem: {
    width: 150,
    height: 100,
  },
  badgeTextFinalizado: {
    color: '#721C24', // texto do finalizado
  },
  botaoSecundario: {
    backgroundColor: '#2C3E50',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    justifyContent: 'center',
  },
  botaoSecundarioTexto: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
});