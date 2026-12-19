import React, { useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import { OrdemServico } from '../../types/ordem.types';
import { gerarHtmlOrdemA4 } from '../../services/print.service';

export default function ImprimirOrdemScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const ordem = route.params?.ordem as OrdemServico | undefined;
  const webRef = useRef<WebView>(null);

  const html = useMemo(() => {
    if (!ordem) return '<html><body><p>Ordem não encontrada.</p></body></html>';
    return gerarHtmlOrdemA4(ordem);
  }, [ordem]);

  const dispararImpressao = () => {
    // WebView2 no Windows → abre o diálogo nativo de impressão
    webRef.current?.injectJavaScript(`
      window.print();
      true;
    `);
  };

  if (!ordem) {
    return (
      <View style={styles.center}>
        <Text>Ordem não encontrada.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.link}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <TouchableOpacity
          style={styles.botaoSecundario}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.botaoSecundarioTexto}>Voltar</Text>
        </TouchableOpacity>

        <Text style={styles.tituloToolbar}>Pré-visualização</Text>

        <TouchableOpacity style={styles.botaoImprimir} onPress={dispararImpressao}>
          <Text style={styles.botaoImprimirTexto}>Imprimir</Text>
        </TouchableOpacity>
      </View>

      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webview}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#8B0000" />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#e8e8e8' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  toolbar: {
    height: 52,
    backgroundColor: '#8B0000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  tituloToolbar: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  botaoSecundario: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  botaoSecundarioTexto: { color: '#fff', fontWeight: '600' },
  botaoImprimir: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
  },
  botaoImprimirTexto: { color: '#8B0000', fontWeight: '700' },
  webview: { flex: 1, backgroundColor: '#fff' },
  link: { color: '#8B0000', marginTop: 12, fontWeight: '600' },
});