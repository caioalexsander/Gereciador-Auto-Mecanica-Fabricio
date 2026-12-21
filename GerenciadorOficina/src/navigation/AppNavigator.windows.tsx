
import React from 'react';

import {
  NavigationContainer,
  createNavigatorFactory,
  useNavigationBuilder,
  StackRouter,
} from '@react-navigation/native';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
} from 'react-native';

import ListaOrdensScreen from '../screens/ordens/ListaOrdensScreen';
import FormularioOrdemScreen from '../screens/ordens/FormularioOrdemScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import ImprimirOrdemScreen from '../screens/ordens/ImprimirOrdemScreen';
import OficinaLogo from '../assets/images/oficina-logo.png';
import ListaOrcamentosScreen from '../screens/ordens/ListaOrcamentosScreen';
import ListaFinalizadasScreen from '../screens/ordens/ListaFinalizadasScreen';

// Navegador personalizado para Windows
function WindowsStackNavigator({
  initialRouteName,
  children,
  screenOptions,
  ...rest
}: any) {
  const {
    state,
    descriptors,
    navigation,
    NavigationContent,
  } = useNavigationBuilder(StackRouter, {
    initialRouteName,
    children,
    screenOptions,
    ...rest,
  });

  const rotaAtual = state.routes[state.index];
  const descriptor = descriptors[rotaAtual.key];

  const opcoes = descriptor.options as {
    title?: string;
    showBack?: boolean;
  };

  const titulo = opcoes.title || rotaAtual.name;

  // Por padrão mostra voltar se não for a primeira tela;
  // telas com showBack: false escondem o botão
  const podeVoltar =
    state.index > 0 && opcoes.showBack !== false;

  return (
    <NavigationContent>
      <View style={styles.container}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {podeVoltar && (
              <Pressable
                onPress={() => navigation.goBack()}
                style={styles.backButton}
                accessibilityRole="button"
                accessibilityLabel="Voltar"
              >
                <Text style={styles.backButtonText}>
                  {'←'} Voltar
                </Text>
              </Pressable>
            )}
          </View>

          <View style={styles.headerBrand}>
            <Image
              source={OficinaLogo}
              style={styles.headerLogo}
              resizeMode="contain"
            />

            <Text style={styles.headerTitle}>
              {titulo}
            </Text>
          </View>

          <View style={styles.headerRight} />
        </View>

        {/* Tela ativa */}
        <View style={styles.content}>
          {descriptor.render()}
        </View>
      </View>
    </NavigationContent>
  );
}

const createWindowsStackNavigator =
  createNavigatorFactory(WindowsStackNavigator);

const Stack = createWindowsStackNavigator();

export default function AppNavigatorWindows() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="TelaLogin"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="TelaLogin"
          component={LoginScreen}
          options={{
            title: 'Login Auto Mecânica Fabricio',
          }}
        />
        <Stack.Screen
          name="ImprimirOrdem"
          component={ImprimirOrdemScreen}
          options={{ title: 'Imprimir Ordem' }}
        />
        <Stack.Screen
          name="ListaOrdens"
          component={ListaOrdensScreen}
          options={{
            title: 'Auto Mecânica Fabricio', showBack: false
          }}
        />
        <Stack.Screen
          name="ListaOrcamentos"
          component={ListaOrcamentosScreen}
          options={{ title: 'Auto Mecânica Fabricio', showBack: false }}
        />
        <Stack.Screen
          name="ListaFinalizadas"
          component={ListaFinalizadasScreen}
          options={{ title: 'Auto Mecânica Fabricio', showBack: false }}
        />
        <Stack.Screen
          name="FormularioOrdem"
          component={FormularioOrdemScreen}
          options={({ route }: any) => ({
            title: route.params?.ordemId
              ? 'Editar Ordem'
              : 'Nova Ordem',
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },

  header: {
    height: 58,
    backgroundColor: '#15151a',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#15151a',
  },

  headerLeft: {
    width: 100,
    alignItems: 'flex-start',
  },

  headerRight: {
    width: 100,
  },

  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },

  backButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  headerLogo: {
    width: 60,
    height: 60,
  },
  content: {
    flex: 1,
  },
});
