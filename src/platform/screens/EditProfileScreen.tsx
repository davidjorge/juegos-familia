import { useState } from 'preact/hooks';
import type { Profile } from '../types';
import { AVATARS, AVATAR_COLORS } from '../ui/avatars';
import { AvatarBadge, IconButton, Screen, Svg } from '../ui/components';
import { icons } from '../ui/icons';

const AGES = [3, 4, 5, 6, 7];

/** Id único. No usa crypto.randomUUID porque no existe fuera de HTTPS o localhost. */
function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

interface Props {
  /** null para crear uno nuevo. */
  profile: Profile | null;
  onSave(profile: Profile): void;
  onCancel(): void;
}

export function EditProfileScreen({ profile, onSave, onCancel }: Props) {
  const [name, setName] = useState(profile?.name ?? '');
  const [avatar, setAvatar] = useState(profile?.avatar ?? AVATARS[0].id);
  const [color, setColor] = useState(profile?.color ?? AVATAR_COLORS[0]);
  const [age, setAge] = useState(profile?.age ?? 3);
  const valid = name.trim().length > 0;

  const save = () => {
    if (!valid) return;
    onSave({
      id: profile?.id ?? newId(),
      createdAt: profile?.createdAt ?? Date.now(),
      name: name.trim(),
      avatar,
      color,
      age,
    });
  };

  return (
    <Screen class="edit">
      <div class="corner corner-left">
        <IconButton icon={icons.back} label="Cancelar" onClick={onCancel} />
      </div>
      <div class="edit-body">
        <div class="edit-preview">
          <AvatarBadge profile={{ avatar, color }} class="avatar-xl" />
          <input
            class="name-input"
            type="text"
            placeholder="Nombre"
            maxLength={14}
            value={name}
            onInput={(e) => setName(e.currentTarget.value)}
          />
        </div>
        <div class="edit-options">
          <div class="option-row">
            {AVATARS.map((a) => (
              <button key={a.id} class={`chip ${a.id === avatar ? 'selected' : ''}`} aria-label={a.id} onClick={() => setAvatar(a.id)}>
                <Svg src={a.svg} />
              </button>
            ))}
          </div>
          <div class="option-row">
            {AVATAR_COLORS.map((c) => (
              <button key={c} class={`chip chip-color ${c === color ? 'selected' : ''}`} aria-label={`Color ${c}`} style={{ background: c }} onClick={() => setColor(c)} />
            ))}
          </div>
          <div class="option-row">
            <span class="option-label">Edad</span>
            {AGES.map((a) => (
              <button key={a} class={`chip chip-num ${a === age ? 'selected' : ''}`} onClick={() => setAge(a)}>
                {a}
              </button>
            ))}
          </div>
          <button class="big-btn" disabled={!valid} onClick={save}>
            <Svg src={icons.check} /> Guardar
          </button>
        </div>
      </div>
    </Screen>
  );
}
