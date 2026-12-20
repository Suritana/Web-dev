// Задача 2. Кортежи и enum.
export type RGBColor = [number, number, number];

export enum ColorName {
  Red = 'Red',
  Green = 'Green',
  Blue = 'Blue',
  Yellow = 'Yellow',
}

const colorValues: Record<ColorName, RGBColor> = {
  [ColorName.Red]: [255, 0, 0],
  [ColorName.Green]: [0, 128, 0],
  [ColorName.Blue]: [0, 0, 255],
  [ColorName.Yellow]: [255, 255, 0],
};

export function rgbToHex(color: RGBColor): string {
  const channels = color.map((channel) => {
    if (!Number.isInteger(channel) || channel < 0 || channel > 255) {
      throw new RangeError(`Канал RGB должен быть целым числом от 0 до 255, получено: ${channel}`);
    }
    return channel.toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

export function getColor(name: ColorName): { rgb: RGBColor; hex: string } {
  const rgb = colorValues[name];
  return { rgb, hex: rgbToHex(rgb) };
}

for (const name of Object.values(ColorName)) {
  console.log(name, getColor(name));
}

console.log(rgbToHex([1, 2, 3])); // #010203 — ведущие нули

try {
  rgbToHex([256, 0, 0]);
} catch (error) {
  if (error instanceof RangeError) console.log('RangeError:', error.message);
}
try {
  rgbToHex([10, 1.5, 0]);
} catch (error) {
  if (error instanceof RangeError) console.log('RangeError:', error.message);
}
