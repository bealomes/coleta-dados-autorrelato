import { Platform } from 'react-native';
import type { Slot } from './logic';
import type { Config } from './store';

/**
 * Agenda no sistema as perguntas planejadas, para avisar com o app fechado.
 * Só no celular; na web as perguntas aparecem enquanto o app está aberto.
 * shortcut: o Android só aceita o som padrão do sistema, então `soundName` não troca o som real; trocar por arquivos de áudio próprios.
 */
export async function syncNotifications(slots: Slot[], config: Pick<Config, 'channel' | 'sound' | 'vibration'>): Promise<void> {
  if (Platform.OS === 'web') return;
  const N = await import('expo-notifications');
  await N.cancelAllScheduledNotificationsAsync();
  if (config.channel === 'relogio' || slots.length === 0) return;

  // Canal Android não muda depois de criado; por isso o id carrega a escolha.
  const channelId = `halo-${config.sound ? 'som' : 'mudo'}-${config.vibration ? 'vib' : 'sem'}`;
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync(channelId, {
      name: 'Perguntas do Halo',
      importance: N.AndroidImportance.DEFAULT,
      sound: config.sound ? 'default' : null,
      enableVibrate: config.vibration,
      vibrationPattern: config.vibration ? [0, 250, 250, 250] : undefined,
    });
  }
  const perm = await N.getPermissionsAsync();
  if (perm.status !== 'granted' && !(await N.requestPermissionsAsync()).granted) return;

  for (const s of slots) {
    await N.scheduleNotificationAsync({
      content: { title: 'Halo', body: 'Você tem uma pergunta para responder quando quiser.', sound: config.sound },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: s.at, channelId },
    });
  }
}
