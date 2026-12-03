// ImageFilter Strategy interface, matching the Java project's ImageFilter.
export type FilterId = 'grayscale' | 'invert' | 'sepia' | 'blur' | 'brightness' | 'edge';
export interface Pixels { data: Uint8ClampedArray; width: number; height: number }
export interface Filter { id: FilterId; label: string; radius: number; apply(image: Pixels): Uint8ClampedArray }
