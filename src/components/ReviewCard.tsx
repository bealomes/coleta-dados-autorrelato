import { router } from 'expo-router';
import { reviewDue, REVIEW_DAYS } from '../logic';
import { useStore } from '../store';
import { Button, Card, T } from './ui';

/** Revisão periódica dos ajustes. Aparece só depois de REVIEW_DAYS sem mudança ou conferência. */
export function ReviewCard() {
  const { configChanges, meta, setMeta } = useStore();
  if (!reviewDue(configChanges.at(-1)?.at, meta.lastReviewAt)) return null;
  return (
    <Card>
      <T variant="h3">Hora de rever seus ajustes?</T>
      <T muted>Faz mais de {REVIEW_DAYS} dias desde a última conferência. Mude o que quiser ou mantenha como está.</T>
      <Button label="Rever ajustes" onPress={() => router.push('/setup')} />
      <Button label="Está tudo certo" variant="secondary" onPress={() => setMeta({ lastReviewAt: Date.now() })} />
    </Card>
  );
}
