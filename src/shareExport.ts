import { Platform, Share } from 'react-native';
import { buildExport } from './exportData';
import type { Data } from './store';

/** Na web baixa um arquivo; no celular abre o compartilhamento do sistema. */
export async function shareExport(data: Data): Promise<void> {
  const json = buildExport(data);
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `halo-${data.participantId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }
  await Share.share({ message: json, title: `halo-${data.participantId}.json` });
}
