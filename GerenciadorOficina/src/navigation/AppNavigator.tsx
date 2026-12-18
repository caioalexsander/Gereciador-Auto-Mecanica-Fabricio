import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ListaOrdensScreen from '../screens/ordens/ListaOrdensScreen';
import FormularioOrdemScreen from '../screens/ordens/FormularioOrdemScreen';
import LoginScreen from '../screens/auth/LoginScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#8B0000' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen
          name="ListaOrdens"
          component={ListaOrdensScreen}
          options={{ title: 'Oficina Mecânica' }}
        />
        <Stack.Screen
          name="FormularioOrdem"
          component={FormularioOrdemScreen}
          options={({ route }: any) => ({
            title: route.params?.ordemId ? 'Editar Ordem' : 'Nova Ordem',
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}