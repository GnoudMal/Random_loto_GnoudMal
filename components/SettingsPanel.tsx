import React from 'react';
import { GameSettings } from '../types';
import { Settings, PlayCircle } from 'lucide-react';

interface Props {
  settings: GameSettings;
  setSettings: React.Dispatch<React.SetStateAction<GameSettings>>;
  onStart: () => void;
}

export const SettingsPanel: React.FC<Props> = ({ settings, setSettings, onStart }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setSettings(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'rewards') {
      const rewards = value.split('\n').filter(r => r.trim() !== '');
      setSettings(prev => ({ ...prev, rewards }));
    } else {
      setSettings(prev => ({ ...prev, [name]: value }));
    }
  };

  // const rewardsString = settings.rewards.join('\n');

  return (
    <div className="max-w-md w-full bg-slate-800/90 p-6 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-700 pb-4">
        <Settings className="w-6 h-6 text-yellow-400" />
        <h2 className="text-2xl font-bold text-white">Cấu Hình Game</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">
            Danh sách thưởng (Mỗi dòng 1 mục)
          </label>
          <textarea
            name="rewardsText"
            rows={5}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-yellow-500 outline-none resize-none"
            placeholder={`Ví dụ:
100k
Xe máy
Tràng pháo tay`}
            value={settings.rewardsText}
            onChange={(e) =>
              setSettings(prev => ({
                ...prev,
                rewardsText: e.target.value
              }))
            }
          />

        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Số lượng cầu
            </label>
            <input
              type="number"
              name="ballCount"
              min={1}
              max={50}
              value={settings.ballCount}
              onChange={(e) => setSettings({ ...settings, ballCount: parseInt(e.target.value) || 10 })}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Màu chủ đạo
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                name="baseColor"
                value={settings.baseColor}
                onChange={handleChange}
                className="h-10 w-10 rounded overflow-hidden cursor-pointer"
                disabled={!settings.singleColor}
              />
              <label className="flex items-center text-xs text-slate-400">
                <input
                  type="checkbox"
                  name="singleColor"
                  checked={settings.singleColor}
                  onChange={handleChange}
                  className="mr-2"
                />
                1 Màu
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="noRepeat"
            name="noRepeat"
            checked={settings.noRepeat}
            onChange={handleChange}
            className="w-4 h-4 text-yellow-500 rounded focus:ring-yellow-600 ring-offset-slate-800"
          />
          <label htmlFor="noRepeat" className="ml-2 text-sm font-medium text-slate-300">
            Không lặp lại kết quả đã ra
          </label>
        </div>

        <button
          type="button"
          onClick={onStart}
          disabled={settings.rewardsText.trim().length === 0}
          className="w-full mt-6 bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-400 hover:to-orange-500 text-black font-bold py-3 rounded-lg flex items-center justify-center gap-2 transform transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"

        >
          <PlayCircle className="w-5 h-5" />
          VÀO GAME
        </button>
      </div>
    </div>
  );
};
