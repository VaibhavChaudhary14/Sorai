import { VISION_ART_LIBRARY } from '../../assets/artCards';
import { VISION_STICKERS, WASHI_COLORS } from '../../assets/stickers';
import { VISION_CATEGORIES } from '../../data/constants';
import { useApp } from '../../context/AppContext';
import { compressUploadedImage } from '../../services/storage';
import Modal from '../common/Modal';

export default function MediaPickerModal() {
  const { visionDraft, setVisionDraft, saveVisionCard, closeModal, showToast } = useApp();

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressUploadedImage(file, (dataUrl) => {
      setVisionDraft((prev) => ({ ...prev, imageData: dataUrl, mediaTab: 'upload' }));
      showToast('Photo ready! 📷✨');
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveVisionCard(visionDraft);
  };

  return (
    <Modal title={visionDraft.id ? 'Edit Vision Card' : 'New Vision Card ✨'} onClose={closeModal}>
      {/* 3-Tab Rich Media Picker: Art Library | Stickers | Device Upload */}
      <div className="p-1 t-surface border-2 t-border rounded-2xl grid grid-cols-3 gap-1 mb-3">
        <button
          type="button"
          onClick={() => setVisionDraft((prev) => ({ ...prev, mediaTab: 'art' }))}
          className={`py-1.5 rounded-xl font-display font-bold text-[11px] ${
            visionDraft.mediaTab === 'art' ? 't-a2 border-2 t-border' : 't-muted'
          }`}
        >
          🎨 Art Library
        </button>
        <button
          type="button"
          onClick={() => setVisionDraft((prev) => ({ ...prev, mediaTab: 'sticker' }))}
          className={`py-1.5 rounded-xl font-display font-bold text-[11px] ${
            visionDraft.mediaTab === 'sticker' ? 't-a5 border-2 t-border' : 't-muted'
          }`}
        >
          ✨ Stickers
        </button>
        <button
          type="button"
          onClick={() => setVisionDraft((prev) => ({ ...prev, mediaTab: 'upload' }))}
          className={`py-1.5 rounded-xl font-display font-bold text-[11px] ${
            visionDraft.mediaTab === 'upload' ? 't-a3 border-2 t-border' : 't-muted'
          }`}
        >
          📷 Upload
        </button>
      </div>

      {/* Media Tab Body */}
      {visionDraft.mediaTab === 'art' ? (
        <div className="grid grid-cols-4 gap-1.5 max-h-40 overflow-y-auto no-scrollbar p-1 mb-3">
          {VISION_ART_LIBRARY.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setVisionDraft((prev) => ({ ...prev, artId: a.id }))}
              className={`rounded-xl border-2 t-border overflow-hidden flex flex-col ${
                visionDraft.artId === a.id ? 'ring-2 ring-offset-1 ring-black scale-[1.02]' : 'opacity-80'
              }`}
            >
              <div className="w-full h-12">{a.render()}</div>
              <span className="text-[9px] font-display font-bold py-0.5 t-surface truncate w-full text-center px-0.5">
                {a.label}
              </span>
            </button>
          ))}
        </div>
      ) : visionDraft.mediaTab === 'sticker' ? (
        <div className="grid grid-cols-6 gap-1.5 max-h-40 overflow-y-auto no-scrollbar p-1 mb-3">
          {VISION_STICKERS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setVisionDraft((prev) => ({ ...prev, stickerId: s.id }))}
              className={`h-10 rounded-xl border-2 t-border flex items-center justify-center text-xl ${
                visionDraft.stickerId === s.id ? 't-a2 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
              }`}
            >
              {s.emoji}
            </button>
          ))}
        </div>
      ) : (
        <div className="mb-3 p-3 rounded-2xl border-2 border-dashed t-border t-surface text-center space-y-2">
          {visionDraft.imageData ? (
            <img src={visionDraft.imageData} alt="Uploaded preview" className="w-full h-28 object-cover rounded-xl border-2 t-border mx-auto" />
          ) : (
            <div className="text-xs font-bold t-muted">Pick a photo from your device (auto-compressed!)</div>
          )}
          <label className="inline-block px-4 py-2 rounded-xl t-a3 neo-btn-sm text-xs font-display font-bold cursor-pointer">
            📁 Choose Photo
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </label>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <select
            value={visionDraft.scope}
            onChange={(e) => setVisionDraft((prev) => ({ ...prev, scope: e.target.value }))}
            className="px-2.5 py-2 rounded-xl neo-input text-xs font-bold"
          >
            <option value="month">🌙 This Month</option>
            <option value="year">🌟 This Year</option>
          </select>
          <select
            value={visionDraft.category}
            onChange={(e) => setVisionDraft((prev) => ({ ...prev, category: e.target.value }))}
            className="px-2.5 py-2 rounded-xl neo-input text-xs font-bold"
          >
            {VISION_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <input
          type="text"
          required
          value={visionDraft.title}
          onChange={(e) => setVisionDraft((prev) => ({ ...prev, title: e.target.value }))}
          placeholder="Vision Title (e.g., Cozy Tokyo Cafe)"
          className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
        />
        <input
          type="text"
          required
          value={visionDraft.affirmation}
          onChange={(e) => setVisionDraft((prev) => ({ ...prev, affirmation: e.target.value }))}
          placeholder="Handwritten affirmation..."
          className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
        />

        {/* Washi Tape Color Picker */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-display font-bold uppercase">Washi Tape</span>
          <div className="flex gap-1.5">
            {WASHI_COLORS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setVisionDraft((prev) => ({ ...prev, washiColor: w.hex }))}
                className={`w-6 h-6 rounded-full border-2 t-border ${
                  visionDraft.washiColor === w.hex ? 'scale-110 ring-2 ring-black' : ''
                }`}
                style={{ background: w.hex }}
              />
            ))}
          </div>
        </div>

        <button type="submit" className="w-full py-2.5 rounded-2xl t-a1 neo-btn font-display font-bold text-sm">
          Pin to Vision Board ✨
        </button>
      </form>
    </Modal>
  );
}
