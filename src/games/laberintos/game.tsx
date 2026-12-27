import { render } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { GameContext, GameInstance, Sticker } from '../../platform/types';
import { AGES, buildLevel, closestAge, customLevel, getLevels, type CustomMaze } from './core/levels';
import { emptyProgress, markDone, normalizeProgress, type LabProgress, type LabSelection } from './core/progress';
import { CreatedList, Editor, editorSizes, emptyCreated, MAX_SAVED, type CreatedDoc, type SavedMaze } from './scenes/create';
import { LevelMap, Play, Setup } from './scenes/screens';
import { themeStickers } from './stickers';
import { getTheme } from './themes';
import './styles.css';

/** Ajusta una selección guardada a los temas, personajes y edades que existen hoy. */
function validSelection(last: LabSelection | null, profileAge: number): LabSelection {
  const theme = getTheme(last?.theme ?? '');
  const character = theme.characters.find((c) => c.id === last?.character) ?? theme.characters[0];
  const age = last && AGES.includes(last.age) ? last.age : closestAge(profileAge);
  return { theme: theme.id, character: character.id, age };
}

type View =
  | { name: 'setup' | 'map' | 'created' | 'editor' }
  | { name: 'play'; index: number }
  | { name: 'custom'; maze: SavedMaze };

function LabApp({ ctx }: { ctx: GameContext }) {
  const [progress, setProgress] = useState<LabProgress | null>(null);
  const [created, setCreated] = useState<CreatedDoc>(emptyCreated());
  const [view, setView] = useState<View>({ name: 'setup' });

  useEffect(() => {
    void ctx.storage.load<Partial<LabProgress>>(emptyProgress()).then((p) => setProgress(normalizeProgress(p)));
    void ctx.shared.load(emptyCreated()).then(setCreated);
  }, []);

  const sel = useMemo(() => validSelection(progress?.last ?? null, ctx.profile.age), [progress?.last, ctx.profile.age]);
  if (!progress) return null;
  const theme = getTheme(sel.theme);

  const update = (next: LabProgress) => {
    setProgress(next);
    void ctx.storage.save(next);
  };
  const updateCreated = (mazes: SavedMaze[]) => {
    const next: CreatedDoc = { v: 1, mazes: mazes.slice(0, MAX_SAVED) };
    setCreated(next);
    void ctx.shared.save(next);
  };

  /** Da la siguiente calcomanía del tema que el perfil todavía no tiene. */
  const awardSticker = async (): Promise<Sticker | null> => {
    const owned = new Set(await ctx.stickers.owned());
    const next = themeStickers(sel.theme, sel.character).find((s) => !owned.has(s.id));
    if (!next) return null;
    await ctx.stickers.award(next.id);
    return next;
  };

  const saveDrawn = (drawn: CustomMaze) => {
    const { id, name, avatar, color } = ctx.profile;
    const maze: SavedMaze = {
      ...drawn,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      author: { id, name, avatar, color },
      createdAt: Date.now(),
    };
    updateCreated([maze, ...created.mazes]);
    setView({ name: 'custom', maze });
  };

  switch (view.name) {
    case 'setup':
      return (
        <Setup
          sel={sel}
          audio={ctx.audio}
          onChange={(last) => update({ ...progress, last })}
          onPlay={() => {
            update({ ...progress, last: sel });
            setView({ name: 'map' });
          }}
          onCreate={() => {
            update({ ...progress, last: sel });
            setView({ name: 'created' });
          }}
          onExit={ctx.exit}
        />
      );

    case 'map':
      return (
        <LevelMap
          sel={sel}
          progress={progress}
          audio={ctx.audio}
          unlockAll={ctx.unlockAll}
          onPick={(index) => setView({ name: 'play', index })}
          onBack={() => setView({ name: 'setup' })}
        />
      );

    case 'created':
      return (
        <CreatedList
          mazes={created.mazes}
          profile={ctx.profile}
          theme={theme}
          audio={ctx.audio}
          onNew={() => setView({ name: 'editor' })}
          onPlay={(maze) => setView({ name: 'custom', maze })}
          onDelete={(maze) => updateCreated(created.mazes.filter((m) => m.id !== maze.id))}
          onBack={() => setView({ name: 'setup' })}
        />
      );

    case 'editor':
      return (
        <Editor
          sizes={editorSizes(sel.age)}
          theme={theme}
          characterId={sel.character}
          audio={ctx.audio}
          onDone={saveDrawn}
          onBack={() => setView({ name: 'created' })}
        />
      );

    case 'custom': {
      const level = customLevel(view.maze);
      if (!level) return null;
      return (
        <Play
          key={view.maze.id}
          level={level}
          theme={theme}
          characterId={sel.character}
          audio={ctx.audio}
          hasNext={false}
          onWin={awardSticker}
          onNext={() => {}}
          onMap={() => setView({ name: 'created' })}
        />
      );
    }

    case 'play': {
      const { index } = view;
      return (
        <Play
          key={`${sel.age}-${index}`}
          level={buildLevel(sel.age, index)}
          theme={theme}
          characterId={sel.character}
          audio={ctx.audio}
          hasNext={index + 1 < getLevels(sel.age).length}
          onWin={(result) => {
            update(markDone(progress, sel.age, index, result.perfect));
            return awardSticker();
          }}
          onNext={() => setView({ name: 'play', index: index + 1 })}
          onMap={() => setView({ name: 'map' })}
        />
      );
    }
  }
}

export function mount(container: HTMLElement, ctx: GameContext): GameInstance {
  render(<LabApp ctx={ctx} />, container);
  return { destroy: () => render(null, container) };
}
