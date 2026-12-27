/** Ajustes del dispositivo (no del perfil), guardados en localStorage. */
export type SettingKey = 'muted' | 'voiceOff' | 'unlockAll';

export function getSetting(key: SettingKey): boolean {
  return localStorage.getItem(`jf:${key}`) === '1';
}

export function setSetting(key: SettingKey, value: boolean): void {
  localStorage.setItem(`jf:${key}`, value ? '1' : '0');
}
