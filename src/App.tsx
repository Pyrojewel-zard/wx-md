import React from 'react';
import { Routes, Route, BrowserRouter } from 'react-router-dom';
import './styles/app.css';
import allowedNamesRaw from '../name.txt?raw';

// 懒加载页面组件
const WeeklyTrainingGenerator = React.lazy(
  () => import('./pages/WeeklyTrainingGenerator')
);

const allowedNames = allowedNamesRaw
  .split(/\r?\n/)
  .map((name) => name.trim())
  .filter(Boolean);

const LoginGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [inputName, setInputName] = React.useState('');
  const [authedName, setAuthedName] = React.useState<string | null>(null);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const savedName = window.sessionStorage.getItem('loginName');
    if (savedName && allowedNames.includes(savedName)) {
      setAuthedName(savedName);
    }
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = inputName.trim();
    if (!allowedNames.includes(trimmed)) {
      setError('暂无访问权限，请确认姓名是否在白名单中');
      return;
    }

    setError('');
    setAuthedName(trimmed);
    window.sessionStorage.setItem('loginName', trimmed);
  };

  if (authedName) {
    return <>{children}</>;
  }

  return (
    <div className="login-gate-container">
      <div className="login-gate-card">
        <h1 className="login-gate-title">周常训练推送生成器</h1>
        <p className="login-gate-subtitle">请先完成登录后继续使用</p>
        <form onSubmit={handleSubmit} className="login-gate-form">
          <label className="login-gate-label">
            <span>姓名</span>
            <input
              type="text"
              value={inputName}
              onChange={(event) => setInputName(event.target.value)}
              placeholder="姓名"
            />
          </label>
          {error && <div className="login-gate-error">{error}</div>}
          <button type="submit" className="login-gate-button">
            进入
          </button>
        </form>
      </div>
    </div>
  );
};

function App(): React.ReactElement {
  return (
    <BrowserRouter>
      <div>
        <React.Suspense fallback={<div className="loading-container">加载中...</div>}>
          <Routes>
            <Route
              path="/"
              element={
                <LoginGate>
                  <WeeklyTrainingGenerator />
                </LoginGate>
              }
            />
          </Routes>
        </React.Suspense>
      </div>
    </BrowserRouter>
  );
}

export default App;