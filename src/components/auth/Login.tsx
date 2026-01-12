import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button } from '../common/Button';

export const Login: React.FC = () => {
  const { login, register } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegistering) {
        const success = await register(name.trim(), email.trim(), password, position.trim() || undefined);
        if (!success) {
          setError('이미 사용 중인 이메일입니다.');
        }
      } else {
        const success = await login(email, password);
        if (!success) {
          setError('이메일 또는 비밀번호가 올바르지 않습니다.');
        }
      }
    } catch (err) {
      setError(isRegistering ? '회원가입 중 오류가 발생했습니다.' : '로그인 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-effects" />
      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-8 relative z-10 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl flex items-center justify-center text-white text-2xl mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            스케줄 매니저
          </h1>
          <p className="text-slate-500 text-sm mt-1">Pro Edition v4</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">이름</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="이름을 입력하세요"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none transition-colors"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">이메일</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="이메일을 입력하세요"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none transition-colors"
              required
            />
          </div>
          {isRegistering && (
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">직책</label>
              <input
                type="text"
                value={position}
                onChange={e => setPosition(e.target.value)}
                placeholder="직책을 입력하세요 (선택)"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none transition-colors"
              />
            </div>
          )}
          {error && (
            <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400 text-sm">
              {error}
            </div>
          )}
          <Button type="submit" className="w-full py-3" disabled={loading}>
            {loading ? (isRegistering ? '회원가입 중...' : '로그인 중...') : (isRegistering ? '회원가입' : '로그인')}
          </Button>
        </form>

        {!isRegistering && (
        <div className="mt-8 p-4 bg-slate-900/50 rounded-xl">
          <p className="text-xs text-slate-500 mb-3 text-center">데모 계정</p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                setEmail('user@example.com');
                setPassword('password');
              }}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 hover:border-blue-500 hover:text-blue-400 transition-colors text-left"
            >
              <div className="font-medium">박진호 (CSAP 평가팀장)</div>
              <div className="text-xs text-slate-500">user@example.com</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('kim@example.com');
                setPassword('password');
              }}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-300 hover:border-blue-500 hover:text-blue-400 transition-colors text-left"
            >
              <div className="font-medium">김민수 (개발팀)</div>
              <div className="text-xs text-slate-500">kim@example.com</div>
            </button>
          </div>
          <p className="text-xs text-slate-600 mt-3 text-center">비밀번호: password</p>
        </div>
        )}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setError('');
              setIsRegistering(prev => !prev);
            }}
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            {isRegistering ? '이미 계정이 있으신가요? 로그인' : '계정이 없으신가요? 회원가입'}
          </button>
        </div>
      </div>
    </div>
  );
};
