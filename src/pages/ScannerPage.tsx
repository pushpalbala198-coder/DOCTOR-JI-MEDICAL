import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Camera,
  ScanLine,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  X,
} from 'lucide-react';

interface ScanResult {
  isMedicinePackaging: boolean;
  medicineName: string;
  brand: string;
  visibleIngredients: string[];
  packagingInfo: string;
  expiryDate: string;
  confidence: 'high' | 'moderate' | 'low' | 'unclear';
  warnings: string[];
  rawVisibleText: string;
}

export const ScannerPage: React.FC = () => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPEG, PNG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be under 5 MB.');
      return;
    }
    stopCamera();
    setError('');
    setResult(null);
    setMimeType(file.type || 'image/jpeg');

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPreviewUrl(dataUrl);
      setImageBase64(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const openCamera = async () => {
    setError('');
    setResult(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Camera access is not available in this browser. Please upload a photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setError('Could not access camera permissions. You can still upload a medicine packaging photo.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setPreviewUrl(dataUrl);
    setImageBase64(dataUrl);
    setMimeType('image/jpeg');
    stopCamera();
  };

  const removeImage = () => {
    stopCamera();
    setPreviewUrl(null);
    setImageBase64(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleScan = async () => {
    if (!imageBase64) return;
    setScanning(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/ai/scan-medicine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, mimeType }),
      });
      const data = (await res.json()) as { result?: ScanResult; error?: string };
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Could not scan this image.');
      }
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Medicine scan failed. Please try again.');
    } finally {
      setScanning(false);
    }
  };

  const isLowConfidence =
    result && (!result.isMedicinePackaging || result.confidence === 'low' || result.confidence === 'unclear');

  return (
    <div className="w-full">
      <section className="hero-mesh border-b border-slate-200/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <p className="text-sm font-semibold text-[#1557B8]">AI Packaging Recognition</p>
          <h1
            className="mt-2 font-display font-bold text-[#17243A] tracking-tight"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)' }}
          >
            Medicine Scanner
          </h1>
          <p className="mt-3 text-[15.5px] text-slate-600 max-w-2xl leading-relaxed">
            Upload or capture a clear photo of medicine packaging to read visible text such as name, brand, ingredients, and expiry date. Never consume an unidentified medicine.
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Capture / Preview Card */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="medicine-image-upload"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1557B8] hover:bg-[#10469A] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Upload Image
              </button>
              <button
                type="button"
                onClick={cameraActive ? stopCamera : openCamera}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-[#17243A] hover:bg-slate-50 text-sm font-semibold transition-colors cursor-pointer"
              >
                {cameraActive ? <X className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                {cameraActive ? 'Close Camera' : 'Use Camera'}
              </button>
            </div>

            {/* Viewport */}
            <div className="relative rounded-2xl overflow-hidden border border-dashed border-slate-300 bg-[#F5F8FC] min-h-[290px] flex items-center justify-center">
              {cameraActive ? (
                <div className="relative w-full">
                  <video ref={videoRef} playsInline muted className="w-full max-h-[380px] object-cover" />
                  <div className="absolute bottom-4 inset-x-0 flex justify-center">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="px-5 py-2.5 rounded-xl bg-[#65B83D] hover:bg-[#529B30] text-white font-semibold text-sm shadow-lg cursor-pointer"
                    >
                      Capture Photo
                    </button>
                  </div>
                </div>
              ) : previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview of uploaded medicine packaging"
                  className="w-full max-h-[380px] object-contain p-2"
                />
              ) : (
                <div className="text-center p-8">
                  <span className="w-14 h-14 rounded-2xl bg-white border border-slate-200 mx-auto flex items-center justify-center text-[#1557B8]">
                    <ScanLine className="w-7 h-7" />
                  </span>
                  <p className="mt-4 font-display font-semibold text-[#17243A]">
                    No image selected yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500 max-w-xs mx-auto">
                    Place the strip or box flat in bright light so printed text and expiry date are clearly readable.
                  </p>
                </div>
              )}
            </div>

            {previewUrl && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleScan}
                  disabled={scanning}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#65B83D] hover:bg-[#529B30] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  <ScanLine className="w-4 h-4" />
                  {scanning ? 'Analyzing Packaging...' : 'Scan Medicine'}
                </button>
                <button
                  type="button"
                  onClick={removeImage}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove
                </button>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Results Column */}
          <div className="lg:col-span-6 space-y-5">
            {!result && !scanning && (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-7 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#17243A]">Safety Guidance</h2>
                <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
                  <li>• Only text visibly printed on the photo is extracted — missing details are marked unclear.</li>
                  <li>• Lighting, glare, folded foil, or blurry shots reduce accuracy.</li>
                  <li>• Always confirm identity, suitability, and dosage with a qualified doctor or licensed pharmacist.</li>
                  <li>• Never consume expired, damaged, or unidentified medicines.</li>
                </ul>
              </div>
            )}

            {scanning && (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-7 space-y-4 animate-pulse">
                <div className="h-6 w-48 bg-slate-200 rounded" />
                <div className="h-4 w-full bg-slate-200 rounded" />
                <div className="h-4 w-4/5 bg-slate-200 rounded" />
                <div className="h-24 w-full bg-slate-100 rounded-xl" />
              </div>
            )}

            {result && (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 space-y-5">
                {isLowConfidence ? (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm flex items-start gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Image unclear or uncertain identification</p>
                      <p className="text-xs mt-1">
                        Do not consume any medicine based on an uncertain scan. Retake in bright light or consult a pharmacist directly.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Visible packaging details extracted ({result.confidence} legibility)</p>
                      <p className="text-xs mt-0.5">Verify directly against the physical label and pharmacist advice.</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="p-4 rounded-xl bg-[#F5F8FC]">
                    <p className="text-xs font-medium text-slate-500">Medicine Name</p>
                    <p className="mt-1 font-display font-semibold text-[#17243A]">{result.medicineName}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F5F8FC]">
                    <p className="text-xs font-medium text-slate-500">Brand / Manufacturer</p>
                    <p className="mt-1 font-display font-semibold text-[#17243A]">{result.brand}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F5F8FC]">
                    <p className="text-xs font-medium text-slate-500">Readable Expiry Date</p>
                    <p className="mt-1 font-mono-tabular font-semibold text-[#17243A]">{result.expiryDate}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F5F8FC]">
                    <p className="text-xs font-medium text-slate-500">Packaging Information</p>
                    <p className="mt-1 text-sm text-[#17243A]">{result.packagingInfo}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500 mb-2">Visible Ingredients</p>
                  {result.visibleIngredients.length > 0 ? (
                    <ul className="space-y-1 text-sm text-[#17243A]">
                      {result.visibleIngredients.map((ing, i) => (
                        <li key={i}>• {ing}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500">Not clearly visible on this photo.</p>
                  )}
                </div>

                {result.warnings.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-semibold text-amber-800 mb-1.5">Safety Warnings</p>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {result.warnings.map((w, i) => (
                        <li key={i}>• {w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.rawVisibleText && (
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-medium text-slate-500 mb-1">OCR Text Snapshot</p>
                    <p className="text-xs font-mono text-slate-600 bg-[#F5F8FC] rounded-xl p-3 whitespace-pre-wrap">
                      {result.rawVisibleText}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
