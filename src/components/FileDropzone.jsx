import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { convertFiles, getCredits } from '../api.js';
import UpgradeModal from './UpgradeModal.jsx';

const FREE_LIMIT = 10;

const samples = [
  ['gst', 'Try Sample GST Invoice'],
  ['sbi', 'Try Sample SBI Statement'],
  ['lr', 'Try Sample Lorry Receipt (LR)'],
];

export default function FileDropzone({ compact = false, label = 'Drop PDF, JPG, or PNG here', showSamples = false, sampleKeys }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showUpgrade, setShowUpgrade] = useState(false);

  const handleFiles = async (files) => {
    if (!files || !files.length) return;
    const list = Array.from(files);

    // Check remaining credits before uploading
    let creditsLeft = FREE_LIMIT;
    try {
      const c = await getCredits();
      creditsLeft = c.left ?? 0;
    } catch {
      // server offline — let the upload attempt proceed and show the server error
    }

    if (creditsLeft <= 0) {
      setShowUpgrade(true);
      return;
    }

    const previews = list.map((f) => ({
      name: f.name,
      type: f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : 'image/jpeg'),
      url: URL.createObjectURL(f),
    }));

    setError('');
    setBusy(true);
    try {
      const { batch } = await convertFiles(list);
      navigate('/converter', { state: { fileNames: list.map((f) => f.name), batchId: batch.id, previews } });
    } catch (e) {
      // 402 = out of credits (server-side check)
      if (e.message.includes('402') || /not enough|credits/i.test(e.message)) {
        setShowUpgrade(true);
        setBusy(false);
        return;
      }
      setError(/failed to fetch|networkerror/i.test(e.message)
        ? 'Cannot reach the billsysncai server. Start it with "npm run dev:all".'
        : e.message);
      setBusy(false);
    }
  };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.target === e.currentTarget) && (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); handleFiles(e.dataTransfer.files); }}
        className={`cursor-pointer rounded-xl border border-dashed text-center transition-colors ${
          over ? 'border-brand bg-surface' : 'border-slate-300 hover:border-brand'
        } ${compact ? 'p-8' : 'p-10 sm:p-12'}`}
      >
        <input ref={inputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="hidden"
          onChange={(e) => handleFiles(e.target.files)} />
        <p className="font-medium">{busy ? 'Reading your document… this can take a few seconds' : label}</p>
        {!showSamples && <p className="text-sm text-slate2 mt-1">First {FREE_LIMIT} pages free, no signup required</p>}
        {showSamples && (
          <div className="mt-5 flex flex-wrap justify-center gap-2" onClick={(e) => e.stopPropagation()}>
            {samples.filter(([key]) => !sampleKeys || sampleKeys.includes(key)).map(([key, text]) => (
              <button key={key} onClick={() => navigate('/converter', { state: { sample: key } })}
                className="text-xs sm:text-sm px-3 py-1.5 rounded-full border border-slate-200 bg-white text-slate2 hover:border-brand hover:text-brand transition-colors">
                {text}
              </button>
            ))}
          </div>
        )}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>

      {showUpgrade && <UpgradeModal onClose={() => setShowUpgrade(false)} />}
    </>
  );
}
