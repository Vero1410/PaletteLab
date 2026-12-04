import { useRef, useState } from 'react';
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  formatFileSize,
  MAX_IMAGE_FILE_SIZE_LABEL,
} from '../../utils/imageColorExtractor';
import { GlassButton } from '../ui/GlassButton';

export function ImageDropzone({
  imageMeta,
  isLoading,
  error,
  onFileSelect,
  onRemoveImage,
  onClearError,
}) {
  const inputRef = useRef(null);
  const dragDepthRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    if (isLoading) return;
    inputRef.current?.click();
  };

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
    // Reset value so selecting the same file again still triggers onChange
    event.target.value = '';
  };

  const handleDragEnter = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current += 1;
    if (!isLoading) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isLoading && !isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (isLoading) return;

    const file = event.dataTransfer?.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Upload image file"
      />

      {error && (
        <div
          role="alert"
          className="glass-panel-surface flex items-start justify-between gap-3 rounded-2xl border border-[#F77127]/70 bg-[#F77127]/10 px-4 py-3.5 text-sm text-[#F8F0DB] shadow-[0_12px_32px_-12px_rgba(247,113,39,0.45)]"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F77127]" />
            <div>
              <p className="font-medium text-white">Image could not be processed</p>
              <p className="mt-0.5 text-xs text-[#F8F0DB]/80">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClearError}
            aria-label="Dismiss error"
            className="cursor-pointer rounded-full p-1 text-[#F8F0DB]/60 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F77127]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {!imageMeta ? (
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`glass-panel-surface relative overflow-hidden rounded-[28px] border-2 border-dashed p-7 text-center transition-all duration-300 sm:p-10 ${
            isDragging
              ? 'border-[#F77127] bg-[#115269]/40 shadow-[0_0_48px_-8px_rgba(247,113,39,0.55)]'
              : 'border-[#2A8796]/45 shadow-[0_24px_60px_-18px_rgba(8,31,44,0.9)] hover:border-[#2A8796]/80'
          }`}
        >
          {/* Specular top highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#F8F0DB]/35 to-transparent"
          />

          <div className="mx-auto flex max-w-xl flex-col items-center">
            <div
              className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border transition-all duration-300 ${
                isDragging
                  ? 'scale-110 border-[#F77127] bg-[#F77127]/20 text-[#F77127] shadow-[0_0_28px_rgba(247,113,39,0.45)]'
                  : 'border-[#2A8796]/45 bg-[#115269]/35 text-[#2A8796] shadow-[0_0_24px_-6px_rgba(42,135,150,0.55)]'
              }`}
            >
              {isLoading ? (
                <Loader2 className="h-7 w-7 animate-spin text-[#F77127]" />
              ) : isDragging ? (
                <Upload className="h-7 w-7" />
              ) : (
                <ImagePlus className="h-7 w-7" />
              )}
            </div>

            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {isLoading
                ? 'Analyzing image pigments…'
                : isDragging
                  ? 'Release to extract colors'
                  : 'Drop an image to extract its 5 dominant colors'}
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#F8F0DB]/70">
              {isLoading
                ? 'Running local Canvas quantization to isolate five balanced, distinct tones.'
                : 'Drag and drop any artwork, photograph, or UI screenshot here, or browse from your device.'}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <GlassButton
                variant="primary"
                onClick={openFilePicker}
                disabled={isLoading}
                className="px-6 py-2.5 text-sm"
              >
                <Upload className="h-4 w-4" />
                <span>Browse Files</span>
              </GlassButton>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#F8F0DB]/60">
              <span className="rounded-full border border-[#2A8796]/30 bg-[#081F2C]/55 px-3 py-1 font-mono">
                PNG · JPG · JPEG · WebP
              </span>
              <span className="rounded-full border border-[#2A8796]/30 bg-[#081F2C]/55 px-3 py-1 font-mono">
                Max {MAX_IMAGE_FILE_SIZE_LABEL}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A8796]/30 bg-[#081F2C]/55 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#2A8796]" />
                <span>100% browser-side Canvas</span>
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`glass-panel-surface relative overflow-hidden rounded-[28px] border p-4 transition-all duration-300 sm:p-5 ${
            isDragging
              ? 'border-[#F77127] shadow-[0_0_40px_-8px_rgba(247,113,39,0.55)]'
              : 'border-[#2A8796]/45 shadow-[0_24px_60px_-18px_rgba(8,31,44,0.9)]'
          }`}
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
            {/* Uploaded Image Preview */}
            <div className="relative flex h-52 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#061822]/90 p-2 sm:h-60 lg:h-48 lg:w-72 xl:w-80">
              <img
                src={imageMeta.url}
                alt={`Preview of ${imageMeta.name}`}
                className="max-h-full max-w-full rounded-xl object-contain shadow-lg"
              />

              {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#081F2C]/80 backdrop-blur-sm">
                  <Loader2 className="h-6 w-6 animate-spin text-[#F77127]" />
                  <span className="text-xs font-medium text-[#F8F0DB]">
                    Extracting colors…
                  </span>
                </div>
              )}

              {isDragging && !isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#081F2C]/85 backdrop-blur-sm">
                  <Upload className="h-6 w-6 text-[#F77127]" />
                  <span className="text-xs font-semibold text-white">
                    Drop to replace image
                  </span>
                </div>
              )}
            </div>

            {/* Image Metadata & File Actions */}
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A8796]/40 bg-[#2A8796]/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-[#2A8796] uppercase">
                    Source Image
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#F8F0DB]/60">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#2A8796]" />
                    Processed locally
                  </span>
                </div>

                <h3
                  className="mt-2 truncate font-display text-2xl font-semibold text-white"
                  title={imageMeta.name}
                >
                  {imageMeta.name}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#F8F0DB]/70">
                  <span className="rounded-lg border border-white/10 bg-[#081F2C]/55 px-2.5 py-1">
                    {imageMeta.width} × {imageMeta.height} px
                  </span>
                  <span className="rounded-lg border border-white/10 bg-[#081F2C]/55 px-2.5 py-1">
                    {formatFileSize(imageMeta.size)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <GlassButton
                  variant="glass"
                  onClick={openFilePicker}
                  disabled={isLoading}
                  className="px-4 py-2 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Replace Image</span>
                </GlassButton>

                <GlassButton
                  variant="ghost"
                  onClick={onRemoveImage}
                  disabled={isLoading}
                  className="border border-white/10 px-4 py-2 text-xs text-[#F8F0DB]/80 hover:border-[#F77127]/50 hover:bg-[#F77127]/15 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[#F77127]" />
                  <span>Remove Image</span>
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
