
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
} from 'react-native';

import ListaOrdensScreen from '../screens/ordens/ListaOrdensScreen';
import FormularioOrdemScreen from '../screens/ordens/FormularioOrdemScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import ImprimirOrdemScreen from '../screens/ordens/ImprimirOrdemScreen';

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

  const titulo =
    descriptor.options.title || rotaAtual.name;

  const podeVoltar = state.index > 0;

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

          <Text style={styles.headerTitle}>
            {titulo}
          </Text>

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
            title: 'Login Oficina Mecânica',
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
            title: 'Oficina Mecânica',
          }}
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
    backgroundColor: '#8B0000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#660000',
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

  content: {
    flex: 1,
  },
});
