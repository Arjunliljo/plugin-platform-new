// 1.4.0 -> 2.0.0
export function isMajorUpdate(oldVersion: string, newVersion: string): boolean {
  return oldVersion.split('.')[0] !== newVersion.split('.')[0];
}
