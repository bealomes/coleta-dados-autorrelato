import { router } from 'expo-router';

/** Volta uma tela; se a tela foi aberta direto (recarregar a página, link), vai para o Início. */
export function goBack(): void {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
