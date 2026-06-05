// Cryptographically secure random number generator
export const getCryptoRandomInt = (min: number, max: number): number => {
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  const range = max - min + 1;
  return min + (array[0] % range);
};

export const getRandomColor = () => {
  const hues = [0, 45, 90, 135, 180, 225, 270, 315];
  const hue = hues[Math.floor(Math.random() * hues.length)];
  return `hsl(${hue}, 70%, 50%)`;
};
