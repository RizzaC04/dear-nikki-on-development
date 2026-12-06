import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function EntryComposerModal({
  isOpen,
  editingPost,
  displayName,
  firstName,
  onClose,
  onSave,
}) {
  const [entryTitle, setEntryTitle] = useState(editingPost?.title || '');
  const [entryText, setEntryText] = useState(editingPost?.body || '');
  const [selectedFeeling, setSelectedFeeling] = useState(
    editingPost?.feeling || 'Feeling grateful'
  );
  const [showFeelingPicker, setShowFeelingPicker] = useState(false);
  const [mediaPreview, setMediaPreview] = useState(() => {
    if (editingPost?.image) return { url: editingPost.image, kind: 'image' };
    if (editingPost?.thumbnail) return { url: editingPost.thumbnail, kind: 'video' };
    return null;
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const modalRef = useRef(null);
  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);

  useGSAP(
    () => {
      if (!isOpen) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.gsap-composer-backdrop', {
          opacity: 0,
          duration: 0.25,
          ease: 'power2.out',
        });
        gsap.from('.gsap-composer-card', {
          y: 16,
          scale: 0.94,
          opacity: 0,
          duration: 0.35,
          ease: 'back.out(1.4)',
        });
      });
    },
    { scope: modalRef, dependencies: [isOpen] }
  );

  if (!isOpen) return null;

  const handleMediaSelect = (kind) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (kind === 'image') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const img = new Image();
        img.onload = () => {
          const maxDim = 1280;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const scale = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          setMediaPreview({ url: canvas.toDataURL('image/jpeg', 0.82), kind: 'image' });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    } else {
      if (file.size > 12 * 1024 * 1024) {
        setError('Please choose a video smaller than 12 MB.');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setMediaPreview({ url: reader.result, kind: 'video' });
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleRequestClose = () => {
    if (editingPost) {
      const originalMedia = editingPost.image || editingPost.thumbnail || '';
      const currentMedia = mediaPreview?.url || '';
      const hasChanges =
        entryTitle !== (editingPost.title || '') ||
        entryText !== (editingPost.body || '') ||
        selectedFeeling !== (editingPost.feeling || 'Feeling grateful') ||
        currentMedia !== originalMedia;

      if (hasChanges) {
        setShowDiscardConfirm(true);
        return;
      }
      onClose();
      return;
    }

    if (entryTitle.trim() || entryText.trim() || mediaPreview) {
      setShowDiscardConfirm(true);
      return;
    }
    onClose();
  };

  const handleSubmit = async () => {
    if (!entryText.trim() && !mediaPreview) return;
    setIsSaving(true);
    setError('');
    try {
      await onSave({
        title: entryTitle.trim() || 'A little moment',
        body: entryText.trim(),
        feeling: selectedFeeling,
        image: mediaPreview?.kind === 'image' ? mediaPreview.url : undefined,
        thumbnail: mediaPreview?.kind === 'video' ? mediaPreview.url : undefined,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save entry. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div ref={modalRef}>
      <div className="gsap-composer-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-gradient-to-br from-[#CFE0F5]/65 via-[#F7DFE0]/55 to-[#DCE8F7]/65">
        <Card className="gsap-composer-card relative w-full max-w-lg max-h-[90vh] flex flex-col bg-white rounded-3xl border-[#EAE2D8] shadow-[0_20px_60px_rgba(59,49,44,0.12)] py-0 gap-0 overflow-hidden">
          {/* Modal Header */}
          <div className="shrink-0 relative flex items-center justify-center px-6 py-3.5 border-b border-[#F2ECE4]">
            <h2 className="font-serif text-lg font-medium text-[#2E2623]">
              {editingPost ? 'Edit entry' : 'Create entry'}
            </h2>
            <button
              type="button"
              onClick={handleRequestClose}
              aria-label="Close"
              className="absolute right-5 w-8 h-8 rounded-full bg-[#F5EFE8] hover:bg-[#EDE4DA] text-xs text-[#5E524C] flex items-center justify-center transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>

          <CardContent className="flex-1 overflow-y-auto no-scrollbar px-6 py-4 space-y-3.5">
            {error && (
              <div className="rounded-xl bg-[#F7DFE0]/70 border border-[#E8B4B9] px-3.5 py-2 text-xs text-[#8C4B52]">
                {error}
              </div>
            )}

            {/* Author & Audience */}
            <div className="flex items-center gap-3">
              <Avatar className="size-10 border border-[#EAE2D8]">
                <AvatarImage src="/images/Kotone.jpg" alt={displayName} className="object-cover" />
                <AvatarFallback>KK</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium text-[#2E2623]">{displayName}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F5EFE8] px-2.5 py-0.5 text-[11px] font-medium text-[#5E524C]">
                    My circle ▾
                  </span>
                  {selectedFeeling && (
                    <span className="inline-flex items-center rounded-full bg-[#EEF2EA] px-2.5 py-0.5 text-[11px] text-[#5E6856]">
                      {selectedFeeling}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Writing Area */}
            <div className="space-y-1.5">
              <Input
                type="text"
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
                placeholder="Entry title (optional)"
                className="border-0 border-b border-[#F2ECE4] rounded-none px-0 text-base font-serif text-[#2E2623] placeholder:text-[#A69991] shadow-none focus-visible:ring-0 focus-visible:border-[#E3A5AC]"
              />
              <p className="font-serif italic text-base text-[#B85D67] pt-1">Dear Nikki,</p>
              <Textarea
                rows={4}
                autoFocus
                value={entryText}
                onChange={(e) => setEntryText(e.target.value)}
                placeholder={`What's on your mind today, ${firstName}?`}
                className="min-h-20 border-0 bg-transparent px-0 py-1 text-sm sm:text-base text-[#3B312C] placeholder:text-[#A69991] shadow-none resize-none focus-visible:ring-0"
              />
            </div>

            {/* Uploaded Media Preview */}
            {mediaPreview && (
              <div className="relative rounded-2xl overflow-hidden border border-[#EAE2D8] bg-[#FAF6F0]">
                {mediaPreview.kind === 'image' ? (
                  <img
                    src={mediaPreview.url}
                    alt="Upload preview"
                    className="w-full max-h-48 object-cover"
                  />
                ) : (
                  <video src={mediaPreview.url} controls className="w-full max-h-48 bg-black" />
                )}
                <button
                  type="button"
                  onClick={() => setMediaPreview(null)}
                  aria-label="Remove media"
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-xs text-[#3B312C] flex items-center justify-center shadow-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Optional Feeling Picker */}
            {showFeelingPicker && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['Feeling grateful', 'Feeling happy', 'Feeling cozy', 'Feeling calm', 'Feeling reflective'].map((feeling) => (
                  <button
                    key={feeling}
                    type="button"
                    onClick={() => setSelectedFeeling(feeling)}
                    className={`rounded-full text-[11px] px-3 py-1 transition-colors cursor-pointer ${
                      selectedFeeling === feeling
                        ? 'bg-[#F7DFE0] text-[#8C4B52] font-medium'
                        : 'bg-[#F5EFE8] text-[#7A6D66] hover:text-[#3B312C]'
                    }`}
                  >
                    {feeling}
                  </button>
                ))}
              </div>
            )}
          </CardContent>

          {/* Pinned Footer Actions */}
          <div className="shrink-0 px-6 pb-5 pt-2 space-y-3 border-t border-[#F2ECE4] bg-white">
            <div className="rounded-2xl border border-[#EAE2D8] px-4 py-2 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#5E524C]">Add to your entry</span>
              <div className="flex items-center gap-1.5">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleMediaSelect('image')}
                  className="hidden"
                />
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleMediaSelect('video')}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => photoInputRef.current?.click()}
                  className="text-xs text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer"
                >
                  <svg className="w-4 h-4 text-[#7D9B76]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <circle cx="8.5" cy="10.5" r="1.5" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 15-5-5L5 19" />
                  </svg>
                  <span>Photo</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => videoInputRef.current?.click()}
                  className="text-xs text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer"
                >
                  <svg className="w-4 h-4 text-[#B85D67]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="6" width="13" height="12" rx="2" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16 10 5-3v10l-5-3v-4Z" />
                  </svg>
                  <span>Video</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setShowFeelingPicker((prev) => !prev)}
                  className="text-xs text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer"
                >
                  <svg className="w-4 h-4 text-[#D9A760]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="9" />
                    <path strokeLinecap="round" d="M8.5 14.5s1.5 2 3.5 2 3.5-2 3.5-2" />
                    <circle cx="9" cy="10" r="0.8" fill="currentColor" />
                    <circle cx="15" cy="10" r="0.8" fill="currentColor" />
                  </svg>
                  <span>Feeling</span>
                </Button>
              </div>
            </div>

            <Button
              type="button"
              disabled={isSaving || (!entryText.trim() && !mediaPreview)}
              onClick={handleSubmit}
              className="w-full rounded-full bg-[#EA9FA7] hover:bg-[#E28D96] disabled:opacity-50 text-white text-sm font-medium py-2.5 cursor-pointer"
            >
              {isSaving ? 'Saving...' : editingPost ? 'Save changes' : 'Share entry'}
            </Button>
          </div>

          {/* Discard Draft / Edit Confirmation */}
          {showDiscardConfirm && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#FAF6F0]/80 backdrop-blur-xs p-6">
              <div className="w-full max-w-xs rounded-2xl bg-white border border-[#EAE2D8] shadow-[0_12px_36px_rgba(59,49,44,0.12)] p-5 text-center space-y-3">
                <h3 className="font-serif text-base text-[#2E2623]">
                  {editingPost ? 'Discard edit?' : 'Discard this draft?'}
                </h3>
                <p className="text-xs text-[#7A6D66] leading-relaxed">
                  {editingPost
                    ? 'You have unsaved changes to your entry. If you close now, your edits will be lost.'
                    : 'You have unsaved writing in your entry. If you close now, your draft will be lost.'}
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <Button
                    type="button"
                    onClick={() => setShowDiscardConfirm(false)}
                    className="w-full rounded-full bg-[#EA9FA7] hover:bg-[#E28D96] text-white text-xs font-medium cursor-pointer"
                  >
                    Continue editing
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={onClose}
                    className="w-full rounded-full text-xs text-[#B85D67] hover:bg-[#F7DFE0]/50 cursor-pointer"
                  >
                    {editingPost ? 'Discard edit' : 'Discard draft'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
