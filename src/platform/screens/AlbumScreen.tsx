import { useEffect, useState } from 'preact/hooks';
import { stickerApi } from '../storage/db';
import type { GameDefinition, Profile, Sticker } from '../types';
import { AvatarBadge, IconButton, Screen, Svg } from '../ui/components';
import { icons } from '../ui/icons';

interface Props {
  profile: Profile;
  games: GameDefinition[];
  onBack(): void;
}

/** Álbum de calcomanías del perfil: las ganadas a color, las demás en silueta. */
export function AlbumScreen({ profile, games, onBack }: Props) {
  const [stickers, setStickers] = useState<Sticker[] | null>(null);
  const [owned, setOwned] = useState<Set<string>>(new Set());

  useEffect(() => {
    void Promise.all([
      Promise.all(games.map((g) => g.loadStickers?.() ?? Promise.resolve([]))),
      stickerApi(profile.id).owned(),
    ]).then(([lists, ids]) => {
      setStickers(lists.flat());
      setOwned(new Set(ids));
    });
  }, [profile.id]);

  const total = stickers?.length ?? 0;
  const have = stickers?.filter((s) => owned.has(s.id)).length ?? 0;

  return (
    <Screen class="album">
      <div class="corner corner-left">
        <IconButton icon={icons.back} label="Volver" onClick={onBack} />
      </div>
      <div class="corner corner-right album-count">
        <AvatarBadge profile={profile} class="avatar-md" />
        <span>
          {have} / {total}
        </span>
      </div>
      <div class="album-grid">
        {stickers?.map((s) => (
          <span key={s.id} class={`sticker ${owned.has(s.id) ? 'owned' : ''}`}>
            <Svg src={s.svg} />
          </span>
        ))}
      </div>
    </Screen>
  );
}
