import { useEffect, useRef, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function ProfileMenu({ displayName = 'Kotone Kiyama', onEditProfile, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open profile menu"
        aria-expanded={open}
        className="rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DFE0]"
      >
        <Avatar className="size-8 border border-[#EAE2D8]">
          <AvatarImage src="/images/Kotone.jpg" alt="Kotone Kiyama" className="object-cover" />
          <AvatarFallback>KK</AvatarFallback>
        </Avatar>
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-64 rounded-3xl bg-white border border-[#EAE2D8] shadow-[0_14px_40px_rgba(59,49,44,0.1)] p-4 z-40 space-y-2">
          {/* Profile header */}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onEditProfile?.();
            }}
            className="w-full flex items-center gap-3 p-2 rounded-2xl hover:bg-[#FAF6F0] transition-colors text-left cursor-pointer"
          >
            <Avatar className="size-11 border border-[#EAE2D8] shrink-0">
              <AvatarImage src="/images/Kotone.jpg" alt="Kotone Kiyama" className="object-cover" />
              <AvatarFallback>KK</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#8C4B52] truncate">{displayName}</p>
              <p className="text-xs text-[#B85D67]/80">Edit Profile</p>
            </div>
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-3.5 px-2.5 py-2.5 rounded-2xl hover:bg-[#FAF6F0] transition-colors text-left cursor-pointer"
          >
            <svg className="w-7 h-7 text-[#F2A8B0] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
            <span className="text-sm font-medium text-[#8C4B52]">Settings</span>
          </button>

          {/* Help */}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-3.5 px-2.5 py-2.5 rounded-2xl hover:bg-[#FAF6F0] transition-colors text-left cursor-pointer"
          >
            <svg className="w-7 h-7 text-[#F2A8B0] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 9.5a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7" />
              <circle cx="12" cy="17" r="0.8" fill="currentColor" />
            </svg>
            <span className="text-sm font-medium text-[#8C4B52]">Help</span>
          </button>

          {/* Log out */}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout?.();
            }}
            className="w-full flex items-center gap-3.5 px-2.5 py-2.5 rounded-2xl hover:bg-[#FAF6F0] transition-colors text-left cursor-pointer"
          >
            <svg className="w-7 h-7 text-[#F2A8B0] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 16l4-4-4-4M19 12H9" />
            </svg>
            <span className="text-sm font-medium text-[#8C4B52]">Log out</span>
          </button>
        </div>
      )}
    </div>
  );
}
