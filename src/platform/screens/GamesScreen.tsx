import { useEffect, useRef } from 'preact/hooks';
import { audio } from '../audio/sfx';
import { getSetting } from '../settings';
import { gameStorage, sharedStorage, stickerApi } from '../storage/db';
import type { GameDefinition, GameInstance, Profile } from '../types';
import { AvatarBadge, IconButton, Screen, Svg } from '../ui/components';
import { icons } from '../ui/icons';

interface GamesProps {
  profile: Profile;
  games: GameDefinition[];
  onPick(game: GameDefinition): void;
  onAlbum(): void;
  onBack(): void;
}

/** Selector de juegos. */
export function GamesScreen({ profile, games, onPick, onAlbum, onBack }: GamesProps) {
  return (
    <Screen class="games">
      <div class="corner corner-left">
        <IconButton icon={icons.back} label="Cambiar de jugador" onClick={onBack} />
      </div>
      <div class="corner corner-right corner-row">
        <IconButton icon={icons.album} label="Álbum de calcomanías" class="album-btn" onClick={onAlbum} />
        <AvatarBadge profile={profile} class="avatar-md" />
      </div>
      <div class="game-grid">
        {games.map((g) => (
          <button
            key={g.id}
            class="game-card"
            style={{ background: g.color }}
            aria-label={g.title}
            onClick={() => {
              audio.play('tap');
              onPick(g);
            }}
          >
            <Svg src={g.icon} class="game-icon" />
            <span class="game-title">{g.title}</span>
          </button>
        ))}
      </div>
    </Screen>
  );
}

interface HostProps {
  profile: Profile;
  game: GameDefinition;
  onExit(): void;
}

/** Carga el juego y lo monta; al salir lo destruye. */
export function GameHost({ profile, game, onExit }: HostProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let instance: GameInstance | null = null;
    let cancelled = false;
    void game.load().then((mod) => {
      if (cancelled || !ref.current) return;
      instance = mod.mount(ref.current, {
        profile,
        storage: gameStorage(profile.id, game.id),
        shared: sharedStorage(game.id),
        stickers: stickerApi(profile.id),
        audio,
        unlockAll: getSetting('unlockAll'),
        exit: onExit,
      });
    });
    return () => {
      cancelled = true;
      instance?.destroy();
    };
  }, [profile.id, game.id]);

  return <div class="game-host" ref={ref} />;
}
