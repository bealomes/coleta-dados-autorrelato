// Arquivos de áudio importados como asset. O Metro resolve para um id numérico, que o expo-audio aceita.
declare module '*.wav' {
  const source: number;
  export default source;
}
