import React, { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Modal } from '../common/Modal';
import { Location } from '../../types';

export const LocationModal: React.FC = () => {
  const { activeModal, closeModal, addLocation, deleteLocation, locations, currentUser, refreshData } = useApp();
  const isOpen = activeModal === 'location';

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    color: '#3b82f6',
  });
  const [existingLocations, setExistingLocations] = useState<Location[]>([]);

  useEffect(() => {
    if (isOpen) {
      setExistingLocations(locations);
      setFormData({ name: '', address: '', color: '#3b82f6' });
    }
  }, [isOpen, locations]);

  const handleSubmit = async () => {
    if (!formData.name.trim() || !currentUser) return;

    const locationData: Location = {
      id: `location-${Date.now()}`,
      userId: currentUser.id,
      name: formData.name,
      address: formData.address,
      color: formData.color,
    };

    addLocation(locationData);
    await refreshData();
    setFormData({ name: '', address: '', color: '#3b82f6' });
  };

  const handleDelete = async (locationId: string) => {
    if (window.confirm('정말 이 장소를 삭제하시겠습니까?')) {
      deleteLocation(locationId);
      await refreshData();
    }
  };

  const colors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'
  ];

  return (
    <Modal isOpen={isOpen} onClose={closeModal} title="장소 관리">
      <div className="space-y-4">
        {/* Add Form */}
        <div className="p-4 bg-slate-700/50 rounded-lg space-y-3">
          <h3 className="text-sm font-medium text-slate-300">새 장소 추가</h3>
          <Input
            label="장소명"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            placeholder="장소명 입력"
          />
          <Input
            label="주소"
            value={formData.address}
            onChange={e => setFormData({ ...formData, address: e.target.value })}
            placeholder="주소 입력"
          />
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">색상</label>
            <div className="flex gap-2 flex-wrap">
              {colors.map(color => (
                <button
                  key={color}
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-8 h-8 rounded-lg transition-all ${
                    formData.color === color ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <Button onClick={handleSubmit} size="sm" className="w-full">
            추가
          </Button>
        </div>

        {/* Location List */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          <h3 className="text-sm font-medium text-slate-300">저장된 장소 ({existingLocations.length})</h3>
          {existingLocations.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              저장된 장소가 없습니다
            </div>
          ) : (
            existingLocations.map(location => (
              <div
                key={location.id}
                className="p-3 bg-slate-700/30 rounded-lg hover:bg-slate-700/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: location.color }}
                    />
                    <div className="flex-1">
                      <div className="font-medium text-slate-200">{location.name}</div>
                      {location.address && (
                        <div className="text-sm text-slate-400 mt-0.5">📍 {location.address}</div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(location.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-600/50 rounded transition-colors"
                    title="삭제"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
};
