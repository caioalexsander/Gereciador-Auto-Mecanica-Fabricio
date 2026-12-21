import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { ordemService } from '../../services/ordem.service';
import { OrdemServico, ItemServico, TipoOrdem, StatusOrdem } from '../../types/ordem.types';
import { formatarTexto } from '../../utils/formatadores/formatarTexto';
import { formatarTelefone } from '../../utils/formatadores/formatarTelefone';
import { notificarOrdensAtualizadas } from '../../utils/helpers/eventos';

export default function FormularioOrdemScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const ordemId = route.params?.ordemId;

  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // Dados do formulário
  const [tipo, setTipo] = useState<TipoOrdem>('ordem_servico');
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [clienteNome, setClienteNome] = useState('');
  const [clienteEndereco, setClienteEndereco] = useState('');
  const [clienteNumero, setClienteNumero] = useState('');
  const [clienteBairro, setClienteBairro] = useState('');
  const [clienteTelefone, setClienteTelefone] = useState('');

  const [veiculoModelo, setVeiculoModelo] = useState('');
  const [veiculoMarca, setVeiculoMarca] = useState('');
  const [veiculoCor, setVeiculoCor] = useState('');
  const [veiculoAno, setVeiculoAno] = useState('');
  const [veiculoPlaca, setVeiculoPlaca] = useState('');
  const [veiculoKm, setVeiculoKm] = useState('');

  const [servicos, setServicos] = useState<ItemServico[]>([
    { descricao: '', valor: 0 },
  ]);

  const [valorTerceiros, setValorTerceiros] = useState('0');
  const [valorMaterial, setValorMaterial] = useState('0');
  const [valorMaoObra, setValorMaoObra] = useState('0');
  const [observacoes, setObservacoes] = useState('');
  const [status, setStatus] = useState<StatusOrdem>('aberto');

  // Carregar ordem sempre que a tela ganhar foco (edição)
  useFocusEffect(
    useCallback(() => {
      if (!ordemId) return;

      let cancelado = false;

      const carregarOrdem = async () => {
        try {
          setLoading(true);
          const ordem = await ordemService.buscarPorId(ordemId);
          if (cancelado || !ordem) return;

          setTipo(ordem.tipo);
          setStatus(ordem.status ?? 'aberto');
          setData(ordem.data);
          setClienteNome(ordem.cliente_nome);
          setClienteEndereco(ordem.cliente_endereco);
          setClienteNumero(ordem.cliente_numero);
          setClienteBairro(ordem.cliente_bairro);
          setClienteTelefone(ordem.cliente_telefone);
          setVeiculoModelo(ordem.veiculo_modelo);
          setVeiculoMarca(ordem.veiculo_marca);
          setVeiculoCor(ordem.veiculo_cor);
          setVeiculoAno(ordem.veiculo_ano);
          setVeiculoPlaca(ordem.veiculo_placa);
          setVeiculoKm(ordem.veiculo_km);
          setServicos(
            ordem.servicos?.length ? ordem.servicos : [{ descricao: '', valor: 0 }],
          );
          setValorTerceiros(String(ordem.valor_terceiros || 0));
          setValorMaterial(String(ordem.valor_material || 0));
          setValorMaoObra(String(ordem.valor_mao_obra || 0));
          setObservacoes(ordem.observacoes || '');
        } catch (error) {
          if (!cancelado) {
            Alert.alert('Erro', 'Não foi possível carregar a ordem.');
          }
        } finally {
          if (!cancelado) {
            setLoading(false);
          }
        }
      };

      carregarOrdem();

      return () => {
        cancelado = true;
      };
    }, [ordemId]),
  );

  const carregarOrdem = async () => {
    try {
      setLoading(true);
      const ordem = await ordemService.buscarPorId(ordemId);
      if (ordem) {
        setTipo(ordem.tipo);
        setStatus(ordem.status ?? 'aberto');
        setData(ordem.data);
        setClienteNome(ordem.cliente_nome);
        setClienteEndereco(ordem.cliente_endereco);
        setClienteNumero(ordem.cliente_numero);
        setClienteBairro(ordem.cliente_bairro);
        setClienteTelefone(ordem.cliente_telefone);
        setVeiculoModelo(ordem.veiculo_modelo);
        setVeiculoMarca(ordem.veiculo_marca);
        setVeiculoCor(ordem.veiculo_cor);
        setVeiculoAno(ordem.veiculo_ano);
        setVeiculoPlaca(ordem.veiculo_placa);
        setVeiculoKm(ordem.veiculo_km);
        setServicos(ordem.servicos?.length ? ordem.servicos : [{ descricao: '', valor: 0 }]);
        setValorTerceiros(String(ordem.valor_terceiros || 0));
        setValorMaterial(String(ordem.valor_material || 0));
        setValorMaoObra(String(ordem.valor_mao_obra || 0));
        setObservacoes(ordem.observacoes || '');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar a ordem.');
    } finally {
      setLoading(false);
    }
  };

  const calcularTotalServicos = () => {
    return servicos.reduce((acc, item) => acc + (Number(item.valor) || 0), 0);
  };

  const calcularTotalGeral = () => {
    return (
      calcularTotalServicos() +
      (Number(valorTerceiros) || 0) +
      (Number(valorMaterial) || 0) +
      (Number(valorMaoObra) || 0)
    );
  };

  const adicionarServico = () => {
    setServicos([...servicos, { descricao: '', valor: 0 }]);
  };

  const removerServico = (index: number) => {
    if (servicos.length === 1) return;
    const novos = [...servicos];
    novos.splice(index, 1);
    setServicos(novos);
  };

  const atualizarServico = (index: number, campo: 'descricao' | 'valor', valor: string) => {
    const novos = [...servicos];
    if (campo === 'descricao') {
      novos[index].descricao = valor;
    } else {
      novos[index].valor = Number(valor) || 0;
    }
    setServicos(novos);
  };

  const salvar = async () => {
    if (!clienteNome.trim()) {
      Alert.alert('Atenção', 'Informe o nome do cliente.');
      return;
    }

    try {
      setSalvando(true);

      const dados = {
        tipo,
        status,
        data,
        cliente_nome: clienteNome.trim(),
        cliente_endereco: clienteEndereco.trim(),
        cliente_numero: clienteNumero.trim(),
        cliente_bairro: clienteBairro.trim(),
        cliente_telefone: clienteTelefone.trim(),
        veiculo_modelo: veiculoModelo.trim(),
        veiculo_marca: veiculoMarca.trim(),
        veiculo_cor: veiculoCor.trim(),
        veiculo_ano: veiculoAno.trim(),
        veiculo_placa: veiculoPlaca.trim().toUpperCase(),
        veiculo_km: veiculoKm.trim(),
        servicos: servicos.filter((s) => s.descricao.trim() !== ''),
        valor_terceiros: Number(valorTerceiros) || 0,
        valor_material: Number(valorMaterial) || 0,
        valor_mao_obra: Number(valorMaoObra) || 0,
        valor_total: calcularTotalGeral(),
        observacoes: observacoes.trim(),
      };

      if (ordemId) {
        await ordemService.atualizar(ordemId, dados);
        navigation.goBack();
        setTimeout(() => {
          notificarOrdensAtualizadas();
          Alert.alert('Sucesso', 'Ordem atualizada com sucesso!');
        }, 300);
      } else {
        await ordemService.criar(dados);
        navigation.goBack();
        setTimeout(() => {
          notificarOrdensAtualizadas();
          Alert.alert('Sucesso', 'Ordem criada com sucesso!');
        }, 300);
      }

    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível salvar a ordem.');
    } finally {
      setSalvando(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#8B0000" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Tipo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tipo</Text>
        <View style={styles.tipoContainer}>
          <TouchableOpacity
            style={[styles.tipoBotao, tipo === 'orcamento' && styles.tipoAtivo]}
            onPress={() => setTipo('orcamento')}
          >
            <Text style={[styles.tipoTexto, tipo === 'orcamento' && styles.tipoTextoAtivo]}>
              Orçamento
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tipoBotao, tipo === 'ordem_servico' && styles.tipoAtivo]}
            onPress={() => setTipo('ordem_servico')}
          >
            <Text style={[styles.tipoTexto, tipo === 'ordem_servico' && styles.tipoTextoAtivo]}>
              Ordem de Serviço
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Data */}
      <View style={styles.section}>
        <Text style={styles.label}>Data</Text>
        <TextInput
          style={styles.input}
          value={data}
          onChangeText={setData}
          placeholder="AAAA-MM-DD"
        />
      </View>

      {/* Cliente */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dados do Cliente</Text>

        <Text style={styles.label}>Nome *</Text>
        <TextInput style={styles.input} value={clienteNome} onChangeText={(texto) => setClienteNome(formatarTexto(texto))} />

        <Text style={styles.label}>Endereço</Text>
        <TextInput style={styles.input} value={clienteEndereco} onChangeText={(texto) => setClienteEndereco(formatarTexto(texto))} />

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Nº</Text>
            <TextInput style={styles.input} value={clienteNumero} onChangeText={setClienteNumero} />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Bairro</Text>
            <TextInput style={styles.input} value={clienteBairro} onChangeText={(texto) => setClienteBairro(formatarTexto(texto))} />
          </View>
        </View>

        <Text style={styles.label}>Telefone</Text>
        <TextInput
          style={styles.input}
          value={clienteTelefone}
          onChangeText={(texto) => setClienteTelefone(formatarTelefone(texto))}
          keyboardType="phone-pad"
          maxLength={16}
        />
      </View>

      {/* Veículo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dados do Veículo</Text>

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Marca</Text>
            <TextInput style={styles.input} value={veiculoMarca} onChangeText={(texto) => setVeiculoMarca(formatarTexto(texto))} />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Modelo</Text>
            <TextInput style={styles.input} value={veiculoModelo} onChangeText={(texto) => setVeiculoModelo(formatarTexto(texto))} />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Cor</Text>
            <TextInput style={styles.input} value={veiculoCor} onChangeText={(texto) => setVeiculoCor(formatarTexto(texto))} />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Ano</Text>
            <TextInput style={styles.input} value={veiculoAno} onChangeText={setVeiculoAno} keyboardType="numeric" />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Placa</Text>
            <TextInput
              style={styles.input}
              value={veiculoPlaca}
              onChangeText={(texto) => {
                setVeiculoPlaca(texto.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7));
              }}
              autoCapitalize="characters"
            />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>KM</Text>
            <TextInput style={styles.input} value={veiculoKm} onChangeText={setVeiculoKm} keyboardType="numeric" />
          </View>
        </View>
      </View>

      {/* Serviços */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Serviços a Executar</Text>

        {servicos.map((item, index) => (
          <View key={index} style={styles.servicoItem}>
            <TextInput
              style={[styles.input, styles.inputDescricao]}
              placeholder="Descrição do serviço"
              value={item.descricao}
              onChangeText={(text) => atualizarServico(index, 'descricao', text)}
            />
            <TextInput
              style={[styles.input, styles.inputValor]}
              placeholder="0,00"
              value={String(item.valor || '')}
              onChangeText={(text) => atualizarServico(index, 'valor', text)}
              keyboardType="numeric"
            />
            <TouchableOpacity onPress={() => removerServico(index)} style={styles.botaoRemover}>
              <Text style={styles.botaoRemoverTexto}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity style={styles.botaoAdicionar} onPress={adicionarServico}>
          <Text style={styles.botaoAdicionarTexto}>+ Adicionar serviço</Text>
        </TouchableOpacity>
      </View>

      {/* Totais */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Valores</Text>

        <Text style={styles.label}>Serviços de Terceiros</Text>
        <TextInput
          style={styles.input}
          value={valorTerceiros}
          onChangeText={setValorTerceiros}
          keyboardType="numeric"
        />

        <Text style={styles.label}>Material Usado</Text>
        <TextInput
          style={styles.input}
          value={valorMaterial}
          onChangeText={setValorMaterial}
          keyboardType="numeric"
        />

        <Text style={styles.label}>Mão de Obra</Text>
        <TextInput
          style={styles.input}
          value={valorMaoObra}
          onChangeText={setValorMaoObra}
          keyboardType="numeric"
        />

        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>TOTAL</Text>
          <Text style={styles.totalValor}>
            {calcularTotalGeral().toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </Text>
        </View>
      </View>
      
      {/* Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Status</Text>
          <View style={styles.tipoContainer}>
            <TouchableOpacity
              style={[styles.tipoBotao, status === 'aberto' && styles.statusAbertoAtivo]}
              onPress={() => setStatus('aberto')}
            >
              <Text style={[styles.tipoTexto, status === 'aberto' && styles.tipoTextoAtivo]}>
                Aberto
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tipoBotao, status === 'finalizado' && styles.statusFinalizadoAtivo]}
              onPress={() => setStatus('finalizado')}
            >
              <Text style={[styles.tipoTexto, status === 'finalizado' && styles.tipoTextoAtivo]}>
                Finalizado
              </Text>
            </TouchableOpacity>
          </View>
        </View>

      {/* Observações */}
      <View style={styles.section}>
        <Text style={styles.label}>Observações</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={observacoes}
          onChangeText={setObservacoes}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Botões */}
      <View style={styles.botoes}>
        <TouchableOpacity
          style={[styles.botao, styles.botaoCancelar]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.botao, styles.botaoSalvar]}
          onPress={salvar}
          disabled={salvando}
        >
          {salvando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.botaoSalvarTexto}>
              {ordemId ? 'Atualizar' : 'Salvar'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B0000',
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: '#555',
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  tipoContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  tipoBotao: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  tipoAtivo: {
    backgroundColor: '#8B0000',
    borderColor: '#8B0000',
  },
  tipoTexto: {
    color: '#555',
    fontWeight: '600',
  },
  tipoTextoAtivo: {
    color: '#fff',
  },
  servicoItem: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
  marginBottom: 8,
  width: '100%',
  },
  inputValor: {
  width: 100,
  flexShrink: 0,
  textAlign: 'left',
  paddingHorizontal: 6,
  fontSize: 14,
  },
  inputDescricao: {
  flex: 1,
  minWidth: 1,
  },
  botaoRemover: {
    padding: 8,
  },
  botaoRemoverTexto: {
    color: '#c00',
    fontSize: 18,
  },
  botaoAdicionar: {
    marginTop: 8,
    padding: 10,
    alignItems: 'center',
  },
  botaoAdicionarTexto: {
    color: '#8B0000',
    fontWeight: '600',
  },
  totalBox: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValor: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8B0000',
  },
  botoes: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  botao: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  botaoCancelar: {
    backgroundColor: '#eee',
  },
  botaoCancelarTexto: {
    color: '#555',
    fontWeight: '600',
  },
  botaoSalvar: {
    backgroundColor: '#8B0000',
  },
  botaoSalvarTexto: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  statusAbertoAtivo: {
    backgroundColor: '#D4EDDA',
    borderColor: '#28A745',
  },
  statusFinalizadoAtivo: {
    backgroundColor: '#F8D7DA',
    borderColor: '#C0392B',
  },
});