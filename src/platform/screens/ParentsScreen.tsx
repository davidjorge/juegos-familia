import { useRef, useState } from 'preact/hooks';
import { getSetting, setSetting, type SettingKey } from '../settings';
import { exportAll, importAll, isBackup, type Backup } from '../storage/db';
import type { Profile } from '../types';
import { AvatarBadge, IconButton, Screen, Svg } from '../ui/components';
import { icons } from '../ui/icons';

interface Props {
  profiles: Profile[];
  onBack(): void;
  onEdit(profile: Profile | null): void;
  onDelete(profile: Profile): void;
  /** Tras importar un respaldo hay que recargar los perfiles. */
  onImported(): void;
}

function Toggle({ setting, icon, label, invert = false }: { setting: SettingKey; icon: string; label: string; invert?: boolean }) {
  const [value, setValue] = useState(getSetting(setting));
  const on = invert ? !value : value;
  return (
    <button
      class={`text-btn toggle ${on ? 'on' : ''}`}
      aria-pressed={on}
      onClick={() => {
        setSetting(setting, !value);
        setValue(!value);
      }}
    >
      <Svg src={icon} /> {label}: {on ? 'sí' : 'no'}
    </button>
  );
}

/** Entrega el respaldo: hoja de compartir en iPad, descarga en computadora. */
async function deliver(backup: Backup): Promise<void> {
  const name = `juegos-respaldo-${backup.exportedAt.slice(0, 10)}.json`;
  const file = new File([JSON.stringify(backup)], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: 'Respaldo de Juegos' });
    return;
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ParentsScreen({ profiles, onBack, onEdit, onDelete, onImported }: Props) {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const exportBackup = async () => {
    try {
      await deliver(await exportAll());
      setMessage('Respaldo listo.');
    } catch {
      setMessage('No se pudo exportar el respaldo.');
    }
  };

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!isBackup(data)) throw new Error('formato');
      setPending(data);
      setMessage('');
    } catch {
      setMessage('Ese archivo no es un respaldo de Juegos.');
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const confirmImport = async () => {
    if (!pending) return;
    await importAll(pending);
    setPending(null);
    setMessage('Respaldo importado.');
    onImported();
  };

  return (
    <Screen class="parents">
      <div class="corner corner-left">
        <IconButton icon={icons.back} label="Volver" onClick={onBack} />
      </div>
      <h1 class="title">Zona de papás</h1>
      <div class="parents-body">
        <section class="panel">
          <h2>Perfiles</h2>
          {profiles.map((p) => (
            <div key={p.id} class="row">
              <AvatarBadge profile={p} class="avatar-sm" />
              <span class="row-name">
                {p.name} <small>{p.age} años</small>
              </span>
              {confirming === p.id ? (
                <>
                  <button class="text-btn danger" onClick={() => onDelete(p)}>
                    Borrar perfil y avances
                  </button>
                  <button class="text-btn" onClick={() => setConfirming(null)}>
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  <IconButton icon={icons.pencil} label={`Editar ${p.name}`} class="small" onClick={() => onEdit(p)} />
                  <IconButton icon={icons.trash} label={`Borrar ${p.name}`} class="small" onClick={() => setConfirming(p.id)} />
                </>
              )}
            </div>
          ))}
          <button class="text-btn primary" onClick={() => onEdit(null)}>
            <Svg src={icons.plus} /> Nuevo perfil
          </button>
        </section>

        <section class="panel">
          <h2>Ajustes</h2>
          <div class="row wrap">
            <Toggle setting="muted" icon={icons.soundOn} label="Sonido" invert />
            <Toggle setting="voiceOff" icon={icons.voice} label="Voz" invert />
            <Toggle setting="unlockAll" icon={icons.unlock} label="Todos los niveles abiertos" />
          </div>
        </section>

        <section class="panel">
          <h2>Respaldo</h2>
          <p class="panel-note">Guarda en un archivo los perfiles, avances, calcomanías y laberintos creados.</p>
          {pending ? (
            <div class="row wrap">
              <span class="row-name">
                Se reemplazará todo por {pending.profiles.length} perfiles del {pending.exportedAt.slice(0, 10)}.
              </span>
              <button class="text-btn danger" onClick={confirmImport}>
                Reemplazar todo
              </button>
              <button class="text-btn" onClick={() => setPending(null)}>
                Cancelar
              </button>
            </div>
          ) : (
            <div class="row wrap">
              <button class="text-btn" onClick={exportBackup}>
                <Svg src={icons.download} /> Exportar
              </button>
              <button class="text-btn" onClick={() => fileRef.current?.click()}>
                <Svg src={icons.upload} /> Importar
              </button>
              <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => readFile(e.currentTarget.files?.[0])} />
            </div>
          )}
          {message && <p class="panel-note">{message}</p>}
        </section>
      </div>
    </Screen>
  );
}
