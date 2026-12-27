import { render } from 'preact';
import { App } from './platform/app';
import { unlockAudioOnFirstTouch } from './platform/audio/sfx';
import { requestPersistence } from './platform/storage/db';
import './platform/ui/base.css';

unlockAudioOnFirstTouch();
requestPersistence();

// Evita zoom por pellizco y menú contextual en iPad.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

render(<App />, document.getElementById('app')!);
