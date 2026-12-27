import type { Profile } from '../types';
import { audio } from '../audio/sfx';
import { AvatarBadge, HoldButton, Screen, Svg } from '../ui/components';
import { icons } from '../ui/icons';

interface Props {
  profiles: Profile[];
  onPick(profile: Profile): void;
  onCreateFirst(): void;
  onParents(): void;
}

/** Primera pantalla: el niño toca su avatar. */
export function ProfilesScreen({ profiles, onPick, onCreateFirst, onParents }: Props) {
  return (
    <Screen class="profiles">
      {profiles.length > 0 && (
        <div class="corner corner-right">
          <HoldButton icon={icons.gear} label="Zona de papás: mantén presionado" onHold={onParents} />
        </div>
      )}
      <h1 class="title">¿Quién juega?</h1>
      {profiles.length === 0 ? (
        <button class="big-btn" onClick={onCreateFirst}>
          <Svg src={icons.plus} /> Crear perfil
        </button>
      ) : (
        <div class="profile-grid">
          {profiles.map((p) => (
            <button
              key={p.id}
              class="profile-card"
              onClick={() => {
                audio.play('tap');
                onPick(p);
              }}
            >
              <AvatarBadge profile={p} class="avatar-xl" />
              <span class="profile-name">{p.name}</span>
            </button>
          ))}
        </div>
      )}
      {profiles.length > 0 && <p class="hint-text">Papás: mantengan presionado el engrane</p>}
    </Screen>
  );
}
