import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Halo } from '../components/Halo';
import { Button, Card, Screen, T } from '../components/ui';
import { alertBorderWidth, withIcon } from '../logic';
import { FIXED_STATES, NEEDS_SUPPORT, useStore } from '../store';
import { getColors, MIN_TOUCH, type, type Colors, type Level } from '../theme';

const FACE = 300;

function WatchButton({ label, onPress, c }: { label: string; onPress: () => void; c: Colors }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.wbtn, { backgroundColor: c.surface, borderColor: c.borderInput }]}
    >
      <Text style={[type.caption, { color: c.text, fontFamily: type.bodyBold.fontFamily }]}>{label}</Text>
    </Pressable>
  );
}

type WatchView = 'menu' | 'pergunta' | 'episodio' | 'apoio' | 'registrado';

/** Simulação do relógio: sempre fundo musgo, poucas palavras, texto de 14 ou mais. */
export default function Watch() {
  const { config, meta, paused, setPaused, addEntry } = useStore();
  const c = getColors('dark', config.reduceColor, config.palette);
  const [view, setView] = useState<WatchView>('menu');
  const [level, setLevel] = useState<Level | null>(null);
  const leaving = !!meta.exitRequestedAt;
  const states = [...config.states, ...FIXED_STATES];

  const answer = (state: string) => {
    addEntry('momentanea', { estado: state, gatilho: 'pessoa', dispositivo: 'relogio' });
    setView(state === NEEDS_SUPPORT ? 'apoio' : 'registrado');
  };

  const logEpisode = (nome: string) => {
    addEntry('episodio', { nome, quando: 'Agora', dispositivo: 'relogio' });
    setView('registrado');
  };

  const alert = level ? c.alert[level] : null;

  return (
    <Screen>
      <View style={[styles.face, { backgroundColor: c.bg, borderColor: c.brandWeak }]}>
        {alert && level ? (
          <View style={[styles.walert, { backgroundColor: alert.bg, borderColor: alert.text, borderWidth: alertBorderWidth(level, config.reduceColor) }]}>
            <Text style={[type.caption, { color: alert.text, fontFamily: type.bodyBold.fontFamily }]}>
              {['●', '▲', '■'][level - 1]} {config.levelNames[level - 1]}
            </Text>
          </View>
        ) : (
          <Halo size={28} onDark />
        )}

        {view === 'menu' && (
          <>
            {paused && <Text style={[type.caption, styles.center, { color: c.text }]}>Perguntas em pausa</Text>}
            <WatchButton c={c} label="Como estou" onPress={() => setView('pergunta')} />
            <WatchButton c={c} label="Episódio" onPress={() => setView('episodio')} />
            {!leaving && <WatchButton c={c} label={paused ? 'Retomar' : 'Pausar'} onPress={() => setPaused(!paused)} />}
          </>
        )}

        {view === 'pergunta' && (
          <>
            <Text style={[type.caption, styles.center, { color: c.text }]}>Como você está?</Text>
            <ScrollView style={styles.list} contentContainerStyle={styles.listInner}>
              {states.map((s) => (
                <WatchButton key={s} c={c} label={withIcon(s, config.stateIcons)} onPress={() => answer(s)} />
              ))}
              <WatchButton c={c} label="Agora não" onPress={() => setView('menu')} />
            </ScrollView>
          </>
        )}

        {view === 'episodio' && (
          <>
            <Text style={[type.caption, styles.center, { color: c.text }]}>Que nome?</Text>
            {config.episodeLabels.slice(0, 2).map((n) => (
              <WatchButton key={n} c={c} label={n} onPress={() => logEpisode(n)} />
            ))}
            <WatchButton c={c} label="Voltar" onPress={() => setView('menu')} />
          </>
        )}

        {view === 'apoio' && (
          <>
            <Text style={[type.caption, styles.center, { color: c.text }]}>Registrado. Estratégias no celular:</Text>
            <Text style={[type.caption, styles.center, { color: c.text }]}>
              {config.strategies.length > 0 ? config.strategies.slice(0, 2).join(' · ') : 'Nenhuma cadastrada'}
            </Text>
            <WatchButton c={c} label="Início" onPress={() => setView('menu')} />
          </>
        )}

        {view === 'registrado' && (
          <>
            <Text style={[type.caption, styles.center, { color: c.text }]}>Registrado.</Text>
            <WatchButton c={c} label="Início" onPress={() => setView('menu')} />
          </>
        )}
      </View>

      <Card>
        <T variant="h3" level={2}>Sobre esta tela</T>
        <T muted>
          Simulação do relógio dentro do celular. A versão para relógio de verdade fica para a próxima etapa.
        </T>
        <T variant="bodyBold">Ver alerta no relógio</T>
        {([1, 2, 3] as const).map((l) => (
          <Button
            key={l}
            label={config.levelNames[l - 1]}
            variant="secondary"
            selected={level === l}
            onPress={() => setLevel(level === l ? null : l)}
          />
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  face: {
    width: FACE,
    height: FACE,
    borderRadius: FACE / 2,
    borderWidth: 6,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 24,
    overflow: 'hidden',
  },
  center: { textAlign: 'center' },
  list: { width: '100%', maxHeight: 200 },
  listInner: { alignItems: 'center', gap: 6, paddingVertical: 4 },
  wbtn: {
    minHeight: MIN_TOUCH,
    minWidth: 150,
    borderRadius: MIN_TOUCH / 2,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  walert: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
});
