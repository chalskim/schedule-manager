import React, { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Toggle } from '../common/Toggle';
import { Input } from '../common/Input';

type SettingsTab = 'general' | 'account' | 'integrations' | 'about';

export const EnvironmentModal: React.FC = () => {
  const { 
    activeModal, 
    closeModal, 
    externalCalendars, 
    toggleExternalCalendar, 
    currentUser 
  } = useApp();
  
  const isOpen = activeModal === 'env';
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  
  // Local settings state (mocking persistence)
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [autoSave, setAutoSave] = useState(true);

  // User profile state
  const [userName, setUserName] = useState(currentUser?.name || '');
  const [userTitle, setUserTitle] = useState(currentUser?.position || '');

  useEffect(() => {
    if (currentUser) {
      setUserName(currentUser.name);
      setUserTitle(currentUser.position || '');
    }
  }, [currentUser]);

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { 
      id: 'general', 
      label: '일반', 
      icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.89 3.31.877 2.42 2.42a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.89 1.543-.877 3.31-2.42 2.42a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.89-3.31-.877-2.42-2.42a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.89-1.543.877-3.31 2.42-2.42.996.575 2.245.166 2.573-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg> 
    },
    { 
      id: 'account', 
      label: '계정', 
      icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> 
    },
    { 
      id: 'integrations', 
      label: '연동', 
      icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg> 
    },
    { 
      id: 'about', 
      label: '정보', 
      icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> 
    },
  ];

  return (
    <Modal isOpen={isOpen} onClose={closeModal} title="설정">
      <div className="flex flex-col h-[500px] -mx-6 -my-6">
        {/* Tabs */}
        <div className="flex border-b border-slate-700/50 px-6 pt-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <section className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-300">화면 표시</h3>
                <div className="bg-slate-800/50 rounded-xl p-4 space-y-4 border border-slate-700/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-slate-200 font-medium">다크 모드</div>
                      <div className="text-xs text-slate-500">어두운 테마를 사용하여 눈의 피로를 줄입니다.</div>
                    </div>
                    <Toggle checked={darkMode} onChange={setDarkMode} />
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-300">앱 동작</h3>
                <div className="bg-slate-800/50 rounded-xl p-4 space-y-4 border border-slate-700/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-slate-200 font-medium">알림 허용</div>
                      <div className="text-xs text-slate-500">중요한 일정 및 업데이트 알림을 받습니다.</div>
                    </div>
                    <Toggle checked={notifications} onChange={setNotifications} />
                  </div>
                  <div className="w-full h-px bg-slate-700/50" />
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-slate-200 font-medium">효과음</div>
                      <div className="text-xs text-slate-500">버튼 클릭 및 알림 발생 시 소리를 재생합니다.</div>
                    </div>
                    <Toggle checked={soundEnabled} onChange={setSoundEnabled} />
                  </div>
                  <div className="w-full h-px bg-slate-700/50" />
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-slate-200 font-medium">자동 저장</div>
                      <div className="text-xs text-slate-500">변경사항을 자동으로 저장합니다.</div>
                    </div>
                    <Toggle checked={autoSave} onChange={setAutoSave} />
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white shadow-lg">
                  {currentUser?.name?.[0] || 'U'}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{currentUser?.name || '게스트'}</h3>
                  <p className="text-sm text-slate-400">{currentUser?.email || '로그인이 필요합니다'}</p>
                </div>
              </div>

              <div className="space-y-4">
                <Input 
                  label="이름" 
                  value={userName} 
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="이름을 입력하세요"
                />
                <Input 
                  label="직책" 
                  value={userTitle} 
                  onChange={(e) => setUserTitle(e.target.value)}
                  placeholder="직책을 입력하세요 (예: PM, 디자이너)"
                />
                <Input 
                  label="이메일" 
                  value={currentUser?.email || ''} 
                  disabled 
                  className="opacity-50 cursor-not-allowed"
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button>변경사항 저장</Button>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="space-y-4">
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
                <div className="flex gap-3">
                  <svg className="w-5 h-5 text-blue-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-blue-200">
                    외부 캘린더를 연결하여 모든 일정을 한곳에서 관리하세요.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {externalCalendars.map(cal => (
                  <div key={cal.id} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:bg-slate-800 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        cal.type === 'google' ? 'bg-white text-red-500' :
                        cal.type === 'outlook' ? 'bg-blue-600 text-white' :
                        cal.type === 'naver' ? 'bg-green-500 text-white' :
                        'bg-slate-600 text-white'
                      }`}>
                        {/* Simple Icon placeholders based on type */}
                        <span className="font-bold text-xs">{cal.type.toUpperCase().slice(0, 1)}</span>
                      </div>
                      <div>
                        <div className="font-medium text-slate-200">{cal.name}</div>
                        <div className="text-xs text-slate-500">
                          {cal.connected ? '동기화됨' : '연결되지 않음'}
                        </div>
                      </div>
                    </div>
                    <Toggle 
                      checked={cal.connected} 
                      onChange={() => toggleExternalCalendar(cal.id)} 
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="text-center py-8 space-y-6">
              <div className="w-20 h-20 bg-slate-800 rounded-2xl mx-auto flex items-center justify-center shadow-xl border border-slate-700">
                <svg className="w-10 h-10 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              
              <div>
                <h2 className="text-xl font-bold text-white mb-2">Schedule Manager Pro</h2>
                <p className="text-slate-400">Version 4.0.0</p>
              </div>

              <div className="space-y-2 text-sm text-slate-500 max-w-xs mx-auto">
                <p>© 2024 Schedule Manager Team.</p>
                <p>All rights reserved.</p>
              </div>

              <div className="pt-6 border-t border-slate-800">
                <div className="flex justify-center gap-4 text-xs text-slate-400">
                  <a href="#" className="hover:text-blue-400 transition-colors">개인정보처리방침</a>
                  <span className="text-slate-700">|</span>
                  <a href="#" className="hover:text-blue-400 transition-colors">이용약관</a>
                  <span className="text-slate-700">|</span>
                  <a href="#" className="hover:text-blue-400 transition-colors">오픈소스 라이선스</a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};