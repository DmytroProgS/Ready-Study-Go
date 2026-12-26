import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildPlan, clampReps, clampRest, clampSeconds, DEFAULT_SETTINGS,
  findExercise, NECK_VIDEO_ID, normalizeSettings,
} from '../../data/neckExercises';
import NeckFigure from './NeckFigure';
import './NeckPage.css';

const videoUrl = (seconds = 0) => `https://www.youtube.com/watch?v=${NECK_VIDEO_ID}${seconds ? `&t=${seconds}s` : ''}`;
const STORAGE_KEY = 'neck-gymnastics-v2';

function loadSettings() {
  try {
    return normalizeSettings(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function formatTime(ms) {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

// Поле приймає проміжний текст, а значення виправляє після завершення вводу.
function NumberField({ value, onCommit, clamp, label }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = () => {
    const next = text.trim() === '' ? value : clamp(text);
    setText(String(next));
    if (next !== value) onCommit(next);
  };
  return (
    <input
      type="number"
      inputMode="numeric"
      aria-label={label}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
    />
  );
}

function NeckPage() {
  const [settings, setSettings] = useState(loadSettings);
  const [status, setStatus] = useState('idle'); // idle | running | paused | done
  const [elapsed, setElapsed] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const startedAt = useRef(0);
  const lastStep = useRef(0);
  const audio = useRef(null);
  const soundOn = useRef(settings.sound);
  soundOn.current = settings.sound;

  const plan = useMemo(() => buildPlan(settings), [settings]);
  const total = plan.length ? plan[plan.length - 1].end : 0;
  const active = status === 'running' || status === 'paused';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Без сховища тренажер працює, лише не пам'ятає налаштувань.
    }
  }, [settings]);

  // Браузер дозволяє звук тільки після натискання кнопки.
  const unlockAudio = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audio.current) audio.current = new AudioContext();
    if (audio.current.state !== 'running') audio.current.resume().catch(() => {});
  };

  const beep = useCallback((count = 1) => {
    const context = audio.current;
    if (!context || !soundOn.current) return;
    for (let i = 0; i < count; i += 1) {
      const at = context.currentTime + 0.02 + i * 0.3;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.4, at + 0.01);
      gain.gain.setValueAtTime(0.4, at + 0.14);
      gain.gain.linearRampToValueAtTime(0, at + 0.18);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(at);
      oscillator.stop(at + 0.2);
    }
  }, []);

  useEffect(() => () => { audio.current?.close(); }, []);

  useEffect(() => {
    if (status !== 'running') return undefined;
    const tick = () => {
      const now = performance.now() - startedAt.current;
      if (now >= total) {
        beep(3);
        setElapsed(total);
        setStatus('done');
        return;
      }
      const index = plan.findIndex((step) => now < step.end);
      if (index !== lastStep.current) {
        lastStep.current = index;
        beep();
      }
      setElapsed(now);
    };
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [status, plan, total, beep]);

  // Не даємо екрану телефона згаснути під час вправ.
  useEffect(() => {
    if (status !== 'running' || !navigator.wakeLock) return undefined;
    let lock = null;
    let stopped = false;
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (stopped) next.release();
        else lock = next;
      } catch {
        // Браузер може відмовити, наприклад у режимі економії батареї.
      }
    };
    request();
    document.addEventListener('visibilitychange', request);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', request);
      lock?.release();
    };
  }, [status]);

  const run = (from) => {
    unlockAudio();
    startedAt.current = performance.now() - from;
    setElapsed(from);
    setStatus('running');
  };
  const start = () => {
    lastStep.current = 0;
    run(0);
    beep();
  };
  const reset = () => {
    setStatus('idle');
    setElapsed(0);
  };

  const index = Math.max(0, plan.findIndex((step) => elapsed < step.end));
  const step = plan[index];
  // Кнопки ⏮ ⏭ ведуть до початку вправи. На її початку ⏮ відкриває попередню.
  const exerciseStart = (exercise) => plan.findIndex((item) => item.exercise === exercise);
  const jump = (exercise) => {
    const target = exerciseStart(exercise);
    if (target < 0) return;
    lastStep.current = target;
    startedAt.current = performance.now() - plan[target].start;
    setElapsed(plan[target].start);
    beep();
  };

  const change = (patch) => {
    setSettings((current) => ({ ...current, ...patch }));
    if (status === 'done') reset();
  };
  const changeItem = (id, patch) => change({
    items: settings.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
  });
  const move = (from, to) => {
    const items = [...settings.items];
    items.splice(to, 0, ...items.splice(from, 1));
    change({ items });
  };

  const pose = active ? step.pose : 'center';
  const exerciseCount = plan.length ? plan[plan.length - 1].exercise + 1 : 0;
  let title = 'Почнемо?';
  let hint = plan.length ? `Вправ: ${exerciseCount}, разом ${formatTime(total)}` : 'Увімкни хоча б одну вправу в списку нижче.';
  if (active) {
    title = step.title;
    hint = step.type === 'rest' ? `Далі: ${plan[index + 1].title}` : step.hint;
  } else if (status === 'done') {
    title = 'Готово! 👏';
    hint = 'Усі вправи виконано.';
  }

  return (
    <div className="neck-page" lang="uk">
      <h1>Гімнастика для шиї</h1>

      <section className="neck-card neck-player">
        <NeckFigure pose={pose} label={title} />
        {active && <p className="neck-exercise">Вправа {step.exercise + 1} з {exerciseCount}: {step.name}</p>}
        <h2 aria-live="polite">{title}</h2>
        <p className="neck-hint">{hint}</p>
        {active && (
          <>
            <div className="neck-count" role="timer">{Math.ceil((step.end - elapsed) / 1000)}</div>
            <progress max={total} value={elapsed} aria-label="Загальний прогрес" />
            <p className="neck-meta">
              Залишилося {formatTime(total - elapsed)}
              {step.rep > 0 && ` · Повтор ${step.rep}`}
            </p>
          </>
        )}
        <div className="neck-controls">
          {!active && (
            <button type="button" className="neck-main" disabled={!plan.length} onClick={start}>
              {status === 'done' ? '↻ Ще раз' : '▶ Почати'}
            </button>
          )}
          {active && (
            <>
              <button type="button" aria-label="Попередня вправа" disabled={index === 0} onClick={() => jump(step.type === 'prepare' ? step.exercise - 1 : step.exercise)}>⏮</button>
              {status === 'running'
                ? <button type="button" className="neck-main" onClick={() => setStatus('paused')}>⏸ Пауза</button>
                : <button type="button" className="neck-main" onClick={() => run(elapsed)}>▶ Далі</button>}
              <button type="button" aria-label="Наступна вправа" disabled={step.exercise === exerciseCount - 1} onClick={() => jump(step.exercise + 1)}>⏭</button>
              <button type="button" onClick={reset}>⏹ Стоп</button>
            </>
          )}
        </div>
        <div className="neck-sound">
          <label>
            <input type="checkbox" checked={settings.sound} onChange={(event) => setSettings({ ...settings, sound: event.target.checked })} />
            Сигнал «пік»
          </label>
          <button type="button" disabled={!settings.sound} onClick={() => { unlockAudio(); beep(); }}>🔔 Перевірити звук</button>
        </div>
      </section>

      <p className="neck-warning">Рухайся повільно й без болю. Якщо з’явився біль, запаморочення чи оніміння, зупинись. Після травми, при гострому болю або хворобах шиї спершу порадься з лікарем.</p>

      <fieldset className="neck-card neck-settings" disabled={active}>
        <h2>Вправи</h2>
        <p className="neck-hint">{active ? 'Щоб змінити список, натисни «Стоп».' : 'Зміни порядок, секунди й повтори або вимкни зайве. Усе збережеться.'}</p>
        <div className="neck-controls neck-presets">
          <button type="button" onClick={() => change({ items: settings.items.map((item) => ({ ...item, reps: 1 })) })}>Коротко: по 1 повтору</button>
          <button type="button" onClick={() => change({ items: DEFAULT_SETTINGS.items, rest: DEFAULT_SETTINGS.rest })}>Повний комплекс</button>
        </div>
        <ol>
          {settings.items.map((item, i) => {
            const { name, videoAt } = findExercise(item.id);
            return (
              <li key={item.id} className={item.enabled ? '' : 'is-off'}>
                <div className="neck-row">
                  <label>
                    <input type="checkbox" checked={item.enabled} onChange={(event) => changeItem(item.id, { enabled: event.target.checked })} />
                    <span>{name}</span>
                  </label>
                  <button type="button" aria-label={`${name}: вище`} disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
                  <button type="button" aria-label={`${name}: нижче`} disabled={i === settings.items.length - 1} onClick={() => move(i, i + 1)}>↓</button>
                </div>
                <div className="neck-row">
                  <NumberField value={item.seconds} clamp={clampSeconds} label={`${name}, секунд`} onCommit={(seconds) => changeItem(item.id, { seconds })} />
                  <span>с ×</span>
                  <NumberField value={item.reps} clamp={clampReps} label={`${name}, повторів`} onCommit={(reps) => changeItem(item.id, { reps })} />
                  <span>повт.</span>
                  <a href={videoUrl(videoAt)} target="_blank" rel="noopener noreferrer" aria-label={`${name}: дивитися у відео`}>▶ {formatTime(videoAt * 1000)}</a>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="neck-options">
          <label>Пауза між позами, с <NumberField value={settings.rest} clamp={clampRest} label="Пауза між позами, секунд" onCommit={(rest) => change({ rest })} /></label>
        </div>
      </fieldset>

      <section className="neck-card">
        <h2>Відео</h2>
        <p className="neck-hint">Вправи за гімнастикою доктора Шишоніна. Додаткову розтяжку дивись у відео <a href={videoUrl(1102)} target="_blank" rel="noopener noreferrer">з 18:22</a>.</p>
        {showVideo ? (
          <iframe
            className="neck-video"
            title="Відео з гімнастикою для шиї"
            src={`https://www.youtube-nocookie.com/embed/${NECK_VIDEO_ID}`}
            allow="encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setShowVideo(true)}>▶ Показати відео тут</button>
        )}
        <p><a href={videoUrl()} target="_blank" rel="noopener noreferrer">Відкрити на YouTube</a></p>
      </section>
    </div>
  );
}

export default NeckPage;
