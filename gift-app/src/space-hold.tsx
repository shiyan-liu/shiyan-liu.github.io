import {StrictMode, useEffect, useState, type FormEvent} from 'react';
import {createRoot} from 'react-dom/client';
import {signInToSpace, supabase} from './space-session';
import './space-hold.css';

type Access = 'checking' | 'locked' | 'inside';

function SpaceHold() {
  const [access, setAccess] = useState<Access>('checking');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) {
      setAccess('locked');
      return;
    }
    const {data} = supabase.auth.onAuthStateChange((_event, session) => {
      setAccess(session ? 'inside' : 'locked');
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await signInToSpace(code);
      setCode('');
    } catch {
      setError('没能打开小空间，请确认暗号后再试一次。');
    } finally {
      setBusy(false);
    }
  }

  return <main className="space-hold">
    {access === 'checking' && <p role="status">正在打开小空间…</p>}
    {access === 'inside' && <article>
      <h1 className="space-hold-message">看到这句话的时候，来找我吧，我们慢慢说。</h1>
      <footer className="space-hold-signoff">
        <span>男朋友</span>
        <time dateTime="2026-11-30">2026 年 11 月 30 日</time>
      </footer>
    </article>}
    {access === 'locked' && <form className="space-hold-form" onSubmit={unlock}>
      <h1>小空间</h1>
      <label htmlFor="space-code">我们的小暗号</label>
      <input autoFocus autoComplete="off" id="space-code" type="password"
        value={code} onChange={event => setCode(event.currentTarget.value)} required/>
      <button disabled={busy}>{busy ? '开门中…' : '开门'}</button>
      {error && <p className="space-hold-error" role="alert">{error}</p>}
    </form>}
  </main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><SpaceHold/></StrictMode>);
