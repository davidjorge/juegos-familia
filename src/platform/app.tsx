import { useEffect, useState } from 'preact/hooks';
import { GAMES } from './registry';
import { audio } from './audio/sfx';
import { AlbumScreen } from './screens/AlbumScreen';
import { EditProfileScreen } from './screens/EditProfileScreen';
import { GameHost, GamesScreen } from './screens/GamesScreen';
import { ParentsScreen } from './screens/ParentsScreen';
import { ProfilesScreen } from './screens/ProfilesScreen';
import { deleteProfile, listProfiles, saveProfile } from './storage/db';
import type { GameDefinition, Profile } from './types';

type View =
  | { name: 'profiles' | 'parents' }
  | { name: 'edit'; profile: Profile | null; from: 'profiles' | 'parents' }
  | { name: 'games' | 'album'; profile: Profile }
  | { name: 'game'; profile: Profile; game: GameDefinition };

export function App() {
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [view, setView] = useState<View>({ name: 'profiles' });

  const reload = () => listProfiles().then(setProfiles);
  useEffect(() => void reload(), []);

  if (!profiles) return null;

  switch (view.name) {
    case 'profiles':
      return (
        <ProfilesScreen
          profiles={profiles}
          onPick={(profile) => {
            audio.say(`¡Hola, ${profile.name}!`);
            setView({ name: 'games', profile });
          }}
          onCreateFirst={() => setView({ name: 'edit', profile: null, from: 'profiles' })}
          onParents={() => setView({ name: 'parents' })}
        />
      );
    case 'parents':
      return (
        <ParentsScreen
          profiles={profiles}
          onBack={() => setView({ name: 'profiles' })}
          onEdit={(profile) => setView({ name: 'edit', profile, from: 'parents' })}
          onDelete={async (p) => {
            await deleteProfile(p.id);
            await reload();
          }}
          onImported={reload}
        />
      );
    case 'edit':
      return (
        <EditProfileScreen
          profile={view.profile}
          onCancel={() => setView({ name: view.from })}
          onSave={async (p) => {
            await saveProfile(p);
            await reload();
            setView({ name: view.from });
          }}
        />
      );
    case 'games':
      return (
        <GamesScreen
          profile={view.profile}
          games={GAMES}
          onPick={(game) => setView({ name: 'game', profile: view.profile, game })}
          onAlbum={() => setView({ name: 'album', profile: view.profile })}
          onBack={() => setView({ name: 'profiles' })}
        />
      );
    case 'album':
      return <AlbumScreen profile={view.profile} games={GAMES} onBack={() => setView({ name: 'games', profile: view.profile })} />;
    case 'game':
      return <GameHost profile={view.profile} game={view.game} onExit={() => setView({ name: 'games', profile: view.profile })} />;
  }
}
