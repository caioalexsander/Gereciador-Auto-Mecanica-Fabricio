
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { supabase } from '../../services/supabase';
import { useNavigation } from '@react-navigation/native';
import OficinaLogo from '../../assets/images/oficina-logo.png';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const navigation = useNavigation<any>();

  const entrar = async () => {
    if (!email.trim() || !senha) {
      Alert.alert(
        'Atenção',
        'Informe seu e-mail e sua senha.'
      );
      return;
    }

    try {
      setCarregando(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: senha,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('E-mail ou senha incorretos.');
        }

        if (error.message.includes('Email not confirmed')) {
          throw new Error('Seu e-mail ainda não foi confirmado.');
        }

        throw error;
      }

      if (!data.session) {
        throw new Error('Não foi possível iniciar sua sessão.');
      }

      navigation.reset({
        index: 0,
        routes: [{ name: 'ListaOrdens' }],
        });

      Alert.alert(
        'Sucesso',
        'Login realizado com sucesso!'
      );

    } catch (error: any) {
      console.error('Erro no login:', error);

      Alert.alert(
        'Erro ao entrar',
        error.message || 'Não foi possível realizar o login.'
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>

          <View style={styles.logoContainer}>
            <Image
              source={OficinaLogo}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.titulo}>
            GERENCIADOR Auto Mecânica Fabricio
          </Text>

          <Text style={styles.subtitulo}>
            Entre com seus dados para continuar
          </Text>

          <View style={styles.formulario}>

            <Text style={styles.label}>E-mail</Text>

            <TextInput
              style={styles.input}
              placeholder="Digite seu e-mail"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!carregando}
            />

            <Text style={styles.label}>Senha</Text>

            <View style={styles.senhaContainer}>
              <TextInput
                style={styles.inputSenha}
                placeholder="Digite sua senha"
                placeholderTextColor="#999"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                editable={!carregando}
                onSubmitEditing={entrar}
              />

              <TouchableOpacity
                onPress={() => setMostrarSenha(!mostrarSenha)}
                disabled={carregando}
                style={styles.botaoMostrar}
              >
                <Text style={styles.textoMostrar}>
                  {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.botaoEntrar,
                carregando && styles.botaoDesabilitado,
              ]}
              onPress={entrar}
              disabled={carregando}
              activeOpacity={0.8}
            >
              {carregando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotao}>
                  ENTRAR
                </Text>
              )}
            </TouchableOpacity>

          </View>

          <Text style={styles.rodape}>
            Sistema de gerenciamento de oficina
          </Text>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },

  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 30,
    elevation: 8,
  },

  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  logo: {
    width: 120,
    height: 120,
  },

  titulo: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
  },

  subtitulo: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 30,
  },

  formulario: {
    width: '100%',
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 15,
  },

  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },

  senhaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    height: 48,
  },

  inputSenha: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#111827',
  },

  botaoMostrar: {
    paddingHorizontal: 12,
    height: '100%',
    justifyContent: 'center',
  },

  textoMostrar: {
    color: '#2563EB',
    fontWeight: '600',
    fontSize: 12,
  },

  botaoEntrar: {
    height: 50,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  textoBotao: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  rodape: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 25,
  },
});
