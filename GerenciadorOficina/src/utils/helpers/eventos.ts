import { DeviceEventEmitter } from 'react-native';

export const EVENTO_ORDENS_ATUALIZADAS = 'ordens_atualizadas';

/** Avisa a lista que precisa recarregar (após criar/editar/excluir). */
export function notificarOrdensAtualizadas() {
  DeviceEventEmitter.emit(EVENTO_ORDENS_ATUALIZADAS);
}