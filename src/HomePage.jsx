import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import ProfileMenu from '@/components/ProfileMenu';
import ProfilePhotoModal from '@/components/ProfilePhotoModal';
import { createPost, deletePost, fetchPosts, updatePost } from '@/lib/posts';

const SAMPLE_POSTS = [
  {
    id: 1,
    author: 'Bonbon Viwus',
    initials: 'BV',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    time: '2 hours ago',
    visibility: 'My circle',
    feeling: 'Feeling grateful',
    title: 'Finding joy in the slow mornings',
    body: 'Dear diary, today I traded my to-do list for a warm cup of tea and a few quiet pages. A little reminder that the small things are the big things. ☀',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
    likes: 24,
    comments: 6,
    type: 'photo',
  },
  {
    id: 2,
    author: 'Jamie Chen',
    initials: 'JC',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    time: '4 hours ago',
    visibility: 'My circle',
    title: 'A perfectly imperfect batch',
    body: 'Flour everywhere, cookies a little wonky, and the happiest kitchen. Baking memories with my little sister.',
    thumbnail: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=500&q=80',
    duration: '0:32',
    likes: 18,
    comments: 3,
    type: 'video',
  },
];

const WEEKLY_MOODS = [
  { day: 'M', mood: 'Grateful', color: 'bg-[#EA9FA7]' },
  { day: 'T', mood: 'Calm', color: 'bg-[#9DB194]' },
  { day: 'W', mood: 'Cozy', color: 'bg-[#E5C185]' },
  { day: 'T', mood: 'Grateful', color: 'bg-[#EA9FA7]' },
  { day: 'F', mood: 'Reflective', color: 'bg-[#C4A7B8]' },
  { day: 'S', mood: null, color: 'bg-[#F5EFE8] border border-dashed border-[#D8CEC3]' },
  { day: 'S', mood: null, color: 'bg-[#F5EFE8] border border-dashed border-[#D8CEC3]' },
];

export default function HomePage({ currentUser, onOpenProfile, onLogout }) {
  const displayName = currentUser
    ? `${currentUser.firstName} ${currentUser.lastName}`.trim()
    : 'Kotone Kiyama';
  const firstName = currentUser?.firstName || 'Kotone';

  const [activeNav, setActiveNav] = useState('My home');
  const [activeTab, setActiveTab] = useState('Following');
  const [posts, setPosts] = useState(SAMPLE_POSTS);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingPostId, setEditingPostId] = useState(null);
  const [openMenuPostId, setOpenMenuPostId] = useState(null);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryText, setEntryText] = useState('');
  const [selectedFeeling, setSelectedFeeling] = useState('Feeling grateful');
  const [showFeelingPicker, setShowFeelingPicker] = useState(false);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [isSavingPost, setIsSavingPost] = useState(false);
  const [postError, setPostError] = useState('');
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [viewedPhoto, setViewedPhoto] = useState(null);
  const containerRef = useRef(null);
  const photoInputRef = useRef(null);
  const videoInputRef = useRef(null);

  useEffect(() => {
    fetchPosts()
      .then((userPosts) => {
        setPosts([...userPosts, ...SAMPLE_POSTS]);
      })
      .catch(() => {
        // Keep sample posts if offline
      });
  }, []);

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
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setMediaPreview({ url: compressed, kind: 'image' });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    } else {
      if (file.size > 12 * 1024 * 1024) {
        setPostError('Please choose a video smaller than 12 MB.');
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

  const resetComposer = () => {
    setEditingPostId(null);
    setEntryTitle('');
    setEntryText('');
    setSelectedFeeling('Feeling grateful');
    setMediaPreview(null);
    setShowFeelingPicker(false);
    setPostError('');
    setShowDiscardConfirm(false);
    setIsComposerOpen(false);
  };

  const handleRequestClose = () => {
    if (editingPostId) {
      const original = posts.find((p) => p.id === editingPostId);
      const originalMedia = original?.image || original?.thumbnail || '';
      const currentMedia = mediaPreview?.url || '';
      const hasChanges =
        entryTitle !== (original?.title || '') ||
        entryText !== (original?.body || '') ||
        selectedFeeling !== (original?.feeling || 'Feeling grateful') ||
        currentMedia !== originalMedia;

      if (hasChanges) {
        setShowDiscardConfirm(true);
        return;
      }
      resetComposer();
      return;
    }

    if (entryTitle.trim() || entryText.trim() || mediaPreview) {
      setShowDiscardConfirm(true);
      return;
    }
    resetComposer();
  };

  const handleOpenEditPost = (post) => {
    setOpenMenuPostId(null);
    setEditingPostId(post.id);
    setEntryTitle(post.title || '');
    setEntryText(post.body || '');
    setSelectedFeeling(post.feeling || 'Feeling grateful');
    if (post.image) {
      setMediaPreview({ url: post.image, kind: 'image' });
    } else if (post.thumbnail) {
      setMediaPreview({ url: post.thumbnail, kind: 'video' });
    } else {
      setMediaPreview(null);
    }
    setPostError('');
    setIsComposerOpen(true);
  };

  const handleDeletePost = async (postId) => {
    setOpenMenuPostId(null);
    try {
      await deletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch {
      // Ignore if already removed
    }
  };

  const handleShareEntry = async () => {
    if (!entryText.trim() && !mediaPreview) return;
    setIsSavingPost(true);
    setPostError('');

    const payload = {
      title: entryTitle.trim() || 'A little moment',
      body: entryText.trim(),
      feeling: selectedFeeling,
      image: mediaPreview?.kind === 'image' ? mediaPreview.url : undefined,
      thumbnail: mediaPreview?.kind === 'video' ? mediaPreview.url : undefined,
    };

    try {
      if (editingPostId) {
        const updated = await updatePost(editingPostId, {
          ...payload,
          image: payload.image ?? null,
          thumbnail: payload.thumbnail ?? null,
        });
        setPosts((prev) => prev.map((p) => (p.id === editingPostId ? updated : p)));
      } else {
        const created = await createPost(payload);
        setPosts((prev) => [created, ...prev]);
      }
      resetComposer();
    } catch (err) {
      setPostError(err.message || 'Could not save entry. Please try again.');
    } finally {
      setIsSavingPost(false);
    }
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.gsap-home-col', {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });
    },
    { scope: containerRef }
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.gsap-feed-card').forEach((card) => {
          if (card.dataset.gsapAnimated) return;
          card.dataset.gsapAnimated = 'true';
          gsap.from(card, {
            y: 24,
            opacity: 0,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              once: true,
            },
          });
        });
      });
      ScrollTrigger.refresh();
    },
    { scope: containerRef, dependencies: [posts.length] }
  );

  useGSAP(
    () => {
      if (!isComposerOpen) return;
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
    { scope: containerRef, dependencies: [isComposerOpen] }
  );

  const navItems = [
    {
      label: 'My home',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
      ),
    },
    {
      label: 'My diary',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h7M8 11h7" />
        </svg>
      ),
    },
    {
      label: 'My circle',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" />
          <circle cx="9.5" cy="7" r="3" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 19v-1a3.5 3.5 0 0 0-2.5-3.35M16.5 4.2a3 3 0 0 1 0 5.6" />
        </svg>
      ),
    },
    {
      label: 'Saved entries',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
        </svg>
      ),
    },
  ];

  const myDiaries = [
    { name: 'I lob cheskeks', dot: 'bg-[#E5989B]' },
    { name: 'Grateful heart', dot: 'bg-[#9DB194]' },
    { name: 'Places & memories', dot: 'bg-[#C4A7B8]' },
  ];

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FAF6F0] text-[#3B312C]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-[#EAE2D8]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:grid lg:grid-cols-12 lg:gap-6">
          {/* Logo */}
          <div className="flex items-center gap-1.5 shrink-0 lg:col-span-3">
            <img
              src="/images/Dear 日記 logo.png"
              alt="Dear 日記"
              className="h-14 w-auto object-contain"
            />
            <span className="font-['Lora',serif] text-xl font-medium tracking-tight text-[#2E2623]">
              Dear Nikki
            </span>
          </div>

          {/* Search Bar */}
          <div className="flex-1 lg:col-span-6">
            <div className="relative">
              <svg
                className="w-4 h-4 text-[#A69991] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
              <Input
                type="text"
                placeholder="Search entries, people, little moments..."
                className="w-full rounded-full bg-[#F5EFE8] border-transparent pl-10 pr-4 h-9 text-xs sm:text-sm text-[#3B312C] placeholder:text-[#A69991] focus-visible:ring-[#F7DFE0] focus-visible:border-[#E3A5AC]"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center justify-end gap-3 shrink-0 lg:col-span-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="rounded-full text-[#7A6D66] hover:bg-[#F5EFE8] cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9" />
              </svg>
            </Button>

            <ProfileMenu
              displayName={displayName}
              onEditProfile={onOpenProfile}
              onLogout={onLogout}
            />
          </div>
        </div>
      </header>

      {/* Main 3-Column Layout */}
      <div className="max-w-330 mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="gsap-home-col lg:col-span-3 lg:sticky lg:top-22 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto no-scrollbar space-y-6">
          {/* User Profile */}
          <button
            type="button"
            onClick={onOpenProfile}
            className="w-full flex items-center gap-3 px-2 py-1.5 rounded-2xl hover:bg-[#F3ECE3] transition-colors text-left cursor-pointer"
          >
            <Avatar className="size-10 border border-[#EAE2D8]">
              <AvatarImage src="/images/Kotone.jpg" alt="Kotone Kiyama" className="object-cover" />
              <AvatarFallback>KK</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-[#2E2623]">{displayName}</p>
              <p className="text-xs text-[#8D7F77]">Your little corner</p>
            </div>
          </button>

          {/* Primary Nav */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = activeNav === item.label;
              return (
                <Button
                  key={item.label}
                  type="button"
                  variant="ghost"
                  onClick={() => setActiveNav(item.label)}
                  className={`w-full justify-start gap-3 px-4 py-2.5 h-auto rounded-xl text-sm cursor-pointer ${
                    isActive
                      ? 'bg-[#F7DFE0] text-[#8C4B52] hover:bg-[#F7DFE0] hover:text-[#8C4B52] font-medium'
                      : 'text-[#5E524C] hover:bg-[#F3ECE3]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Button>
              );
            })}
          </nav>

          {/* Recent Diaries */}
          <div className="px-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A69991] mb-3">
              My diaries
            </p>
            <ul className="space-y-2.5">
              {myDiaries.map((diary) => (
                <li key={diary.name}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    className="h-auto justify-start gap-2.5 px-0 text-xs font-normal text-[#5E524C] hover:text-[#2E2623] hover:bg-transparent transition-colors cursor-pointer"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${diary.dot}`} />
                    <span>{diary.name}</span>
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          {/* Sidebar Footer */}
          <div className="px-2 space-y-1 text-[11px] text-[#A69991]">
            <p>
              <a href="#about" onClick={(e) => e.preventDefault()} className="hover:text-[#7A6D66]">About</a>
              <span className="mx-1.5">·</span>
              <a href="#guidelines" onClick={(e) => e.preventDefault()} className="hover:text-[#7A6D66]">Community guidelines</a>
            </p>
            <p>
              <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-[#7A6D66]">Privacy</a>
              <span className="mx-1.5">·</span>
              <a href="#help" onClick={(e) => e.preventDefault()} className="hover:text-[#7A6D66]">Help &amp; kindness</a>
            </p>
            <p className="pt-1">© 2026 Dear Nikki</p>
          </div>
        </aside>

        {/* Center Feed */}
        <main className="gsap-home-col lg:col-span-6 space-y-5">
          {/* Feed Header */}
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-2xl sm:text-[26px] text-[#2E2623] leading-tight">
                A little life, a lovely story.
              </h1>
              <p className="text-xs text-[#8D7F77] mt-1">
                Make room for the moments that make you, you.
              </p>
            </div>
            <div className="text-right shrink-0 hidden sm:block">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#A69991]">
                Your daily chapter
              </p>
              <p className="text-xs font-medium text-[#5E524C] mt-0.5">
                Friday, December 4
              </p>
            </div>
          </div>

          {/* Composer Card */}
          <Card className="bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] py-4 sm:py-5">
            <CardContent className="px-4 sm:px-5">
              <div className="flex items-start gap-3">
                <Avatar className="size-10 border border-[#EAE2D8] shrink-0">
                  <AvatarImage src="/images/Kotone.jpg" alt="Kotone" className="object-cover" />
                  <AvatarFallback>KK</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-serif italic text-base text-[#B85D67]">
                    Dear Nikki,
                  </p>
                  <Textarea
                    rows={2}
                    readOnly
                    value={entryText}
                    onClick={() => setIsComposerOpen(true)}
                    onFocus={() => setIsComposerOpen(true)}
                    placeholder={`What's on your mind today, ${firstName}?`}
                    className="mt-1 min-h-12 border-0 bg-transparent px-0 py-1 text-sm text-[#3B312C] placeholder:text-[#A69991] shadow-none resize-none focus-visible:ring-0 cursor-pointer"
                  />
                </div>
              </div>

              <Separator className="my-3 bg-[#F2ECE4]" />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#7A6D66]">
                  <Button type="button" variant="ghost" size="xs" onClick={() => setIsComposerOpen(true)} className="text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <circle cx="8.5" cy="10.5" r="1.5" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 15-5-5L5 19" />
                    </svg>
                    <span>Photo</span>
                  </Button>
                  <Button type="button" variant="ghost" size="xs" onClick={() => setIsComposerOpen(true)} className="text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="6" width="13" height="12" rx="2" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m16 10 5-3v10l-5-3v-4Z" />
                    </svg>
                    <span>Video</span>
                  </Button>
                  <Button type="button" variant="ghost" size="xs" onClick={() => { setShowFeelingPicker(true); setIsComposerOpen(true); }} className="text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="9" />
                      <path strokeLinecap="round" d="M8.5 14.5s1.5 2 3.5 2 3.5-2 3.5-2" />
                      <circle cx="9" cy="10" r="0.8" fill="currentColor" />
                      <circle cx="15" cy="10" r="0.8" fill="currentColor" />
                    </svg>
                    <span>Feeling</span>
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    className="text-xs text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer"
                  >
                    <span>My circle</span>
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                    </svg>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setIsComposerOpen(true)}
                    className="rounded-full bg-[#EA9FA7] hover:bg-[#E28D96] text-white text-xs px-4 cursor-pointer"
                  >
                    Share entry
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feed Filter Tabs */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {['Following', 'Discover'].map((tab) => (
                <Button
                  key={tab}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-3.5 text-xs font-medium cursor-pointer ${
                    activeTab === tab
                      ? 'bg-[#F7DFE0] text-[#8C4B52] hover:bg-[#F7DFE0] hover:text-[#8C4B52]'
                      : 'text-[#7A6D66] hover:text-[#3B312C] hover:bg-transparent'
                  }`}
                >
                  {tab}
                </Button>
              ))}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-xs text-[#7A6D66] hover:text-[#3B312C] hover:bg-transparent cursor-pointer"
            >
              <span>Latest entries</span>
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
              </svg>
            </Button>
          </div>

          {/* Posts */}
          {posts.map((post) =>
            post.type === 'photo' ? (
              <Card
                key={post.id}
                className="gsap-feed-card bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] py-5"
              >
                <CardContent className="px-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setViewedPhoto({
                            src: post.avatar,
                            name: post.author,
                            subtitle: post.visibility,
                          })
                        }
                        aria-label={`View ${post.author} profile photo`}
                        className="rounded-full cursor-pointer hover:scale-105 transition-transform"
                      >
                        <Avatar className="size-9 border border-[#EAE2D8]">
                          <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
                          <AvatarFallback>{post.initials}</AvatarFallback>
                        </Avatar>
                      </button>
                      <div>
                        <p className="text-sm font-medium text-[#2E2623]">{post.author}</p>
                        <p className="text-[11px] text-[#8D7F77]">
                          {post.time} · {post.visibility}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {post.feeling && (
                        <Badge
                          variant="secondary"
                          className="rounded-full bg-[#EEF2EA] text-[#5E6856] text-[11px] font-normal px-3 py-1"
                        >
                          {post.feeling}
                        </Badge>
                      )}
                      <div className="relative">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() =>
                            setOpenMenuPostId((prev) => (prev === post.id ? null : post.id))
                          }
                          aria-label="Entry options"
                          className="text-[#8D7F77] hover:text-[#3B312C] cursor-pointer"
                        >
                          •••
                        </Button>

                        {openMenuPostId === post.id && (
                          <div className="absolute right-0 mt-1.5 w-36 rounded-2xl bg-white border border-[#EAE2D8] shadow-[0_10px_28px_rgba(59,49,44,0.1)] p-1.5 z-30">
                            {post.isOwner ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditPost(post)}
                                  className="w-full text-left px-3 py-1.5 rounded-xl text-xs text-[#3B312C] hover:bg-[#FAF6F0] transition-colors cursor-pointer"
                                >
                                  Edit entry
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePost(post.id)}
                                  className="w-full text-left px-3 py-1.5 rounded-xl text-xs text-[#B85D67] hover:bg-[#F7DFE0]/50 transition-colors cursor-pointer"
                                >
                                  Delete entry
                                </button>
                              </>
                            ) : (
                              <span className="block px-3 py-1.5 text-[11px] text-[#A69991]">
                                Sample entry
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-serif text-xl text-[#2E2623]">{post.title}</h2>
                    <p className="text-xs sm:text-sm text-[#5E524C] mt-1.5 leading-relaxed">
                      {post.body}
                    </p>
                  </div>

                  {post.image && (
                    <img
                      src={post.image}
                      alt={post.title}
                      onClick={() =>
                        setViewedPhoto({
                          src: post.image,
                          name: post.title,
                          subtitle: `By ${post.author}`,
                          fullSize: true,
                        })
                      }
                      className="w-full h-64 sm:h-72 object-cover rounded-xl cursor-pointer hover:opacity-95 transition-opacity"
                    />
                  )}

                  <div className="flex items-center justify-between pt-1 text-xs text-[#7A6D66]">
                    <div className="flex items-center gap-5">
                      <Button type="button" variant="ghost" size="xs" className="h-auto gap-1.5 px-0 text-xs text-[#7A6D66] hover:text-[#B85D67] hover:bg-transparent cursor-pointer">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5s-7-4.5-9-9a5.2 5.2 0 0 1 9-5 5.2 5.2 0 0 1 9 5c-2 4.5-9 9-9 9Z" />
                        </svg>
                        <span>{post.likes}</span>
                      </Button>
                      <Button type="button" variant="ghost" size="xs" className="h-auto gap-1.5 px-0 text-xs text-[#7A6D66] hover:text-[#3B312C] hover:bg-transparent cursor-pointer">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1.5-4.8A8.5 8.5 0 1 1 21 11.5Z" />
                        </svg>
                        <span>{post.comments} comments</span>
                      </Button>
                    </div>
                    <Button type="button" variant="ghost" size="icon-xs" aria-label="Save entry" className="h-auto w-auto text-[#7A6D66] hover:text-[#3B312C] hover:bg-transparent cursor-pointer">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
                      </svg>
                    </Button>
                  </div>

                  <Separator className="bg-[#F2ECE4]" />

                  {/* Comment Input */}
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-7 border border-[#EAE2D8]">
                      <AvatarImage src="/images/Kotone.jpg" alt="You" className="object-cover" />
                      <AvatarFallback>KK</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 relative">
                      <Input
                        type="text"
                        placeholder="Leave a little kindness..."
                        className="h-8 rounded-full bg-[#F5EFE8] border-transparent px-3.5 pr-8 text-xs text-[#3B312C] placeholder:text-[#A69991] focus-visible:ring-[#F7DFE0]"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A69991] text-xs pointer-events-none">
                        ☺
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card
                key={post.id}
                className="gsap-feed-card bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] py-5"
              >
                <CardContent className="px-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setViewedPhoto({
                            src: post.avatar,
                            name: post.author,
                            subtitle: post.visibility,
                          })
                        }
                        aria-label={`View ${post.author} profile photo`}
                        className="rounded-full cursor-pointer hover:scale-105 transition-transform"
                      >
                        <Avatar className="size-9 border border-[#EAE2D8]">
                          <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
                          <AvatarFallback>{post.initials}</AvatarFallback>
                        </Avatar>
                      </button>
                      <div>
                        <p className="text-sm font-medium text-[#2E2623]">{post.author}</p>
                        <p className="text-[11px] text-[#8D7F77]">
                          {post.time} · {post.visibility}
                        </p>
                      </div>
                    </div>
                    <Button type="button" variant="ghost" size="icon-xs" className="text-[#8D7F77] hover:text-[#3B312C] cursor-pointer">
                      •••
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-5 relative rounded-xl overflow-hidden">
                      <img
                        src={post.thumbnail}
                        alt={post.title}
                        className="w-full h-32 object-cover"
                      />
                      <div className="absolute inset-0 bg-black/15 flex items-center justify-center">
                        <span className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-[#3B312C] shadow-xs">
                          ▶
                        </span>
                      </div>
                    </div>
                    <div className="sm:col-span-7 space-y-1.5">
                      <h2 className="font-serif text-lg text-[#2E2623]">{post.title}</h2>
                      <p className="text-xs text-[#5E524C] leading-relaxed">{post.body}</p>
                      <p className="text-[10px] uppercase tracking-[0.1em] text-[#A69991] pt-1">
                        Video diary · {post.duration}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs text-[#7A6D66]">
                    <div className="flex items-center gap-5">
                      <Button type="button" variant="ghost" size="xs" className="h-auto gap-1.5 px-0 text-xs text-[#7A6D66] hover:text-[#B85D67] hover:bg-transparent cursor-pointer">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5s-7-4.5-9-9a5.2 5.2 0 0 1 9-5 5.2 5.2 0 0 1 9 5c-2 4.5-9 9-9 9Z" />
                        </svg>
                        <span>{post.likes}</span>
                      </Button>
                      <Button type="button" variant="ghost" size="xs" className="h-auto gap-1.5 px-0 text-xs text-[#7A6D66] hover:text-[#3B312C] hover:bg-transparent cursor-pointer">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1.5-4.8A8.5 8.5 0 1 1 21 11.5Z" />
                        </svg>
                        <span>{post.comments} comments</span>
                      </Button>
                    </div>
                    <Button type="button" variant="ghost" size="icon-xs" aria-label="Save entry" className="h-auto w-auto text-[#7A6D66] hover:text-[#3B312C] hover:bg-transparent cursor-pointer">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
                      </svg>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          )}
        </main>

        {/* Right Sidebar */}
        <aside className="gsap-home-col lg:col-span-3 lg:sticky lg:top-22 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto no-scrollbar space-y-5">
          {/* Prompt Card */}
          <Card className="rounded-2xl border-0 bg-[#F7DFE0] shadow-none py-5">
            <CardContent className="px-5 space-y-3">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#8C4B52] font-medium">
                ☀ A moment for you
              </p>
              <h3 className="font-serif text-lg text-[#2E2623] leading-snug">
                Let&apos;s turn a little moment into a memory.
              </h3>
              <Separator className="bg-[#E8C5C8]" />
              <p className="font-serif italic text-xs text-[#6B4A4E] leading-relaxed">
                What is one small thing that made you smile today?
              </p>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-auto w-full justify-between px-0 text-xs font-medium text-[#8C4B52] hover:text-[#6E363C] hover:bg-transparent pt-1 cursor-pointer"
              >
                <span>Write about this</span>
                <span>→</span>
              </Button>
            </CardContent>
          </Card>

          {/* This Week's Moods Card */}
          <Card className="bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] py-5">
            <CardContent className="px-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-base text-[#2E2623]">This week&apos;s moods</h3>
                <span className="text-[11px] text-[#8D7F77]">Dec 1 – 7</span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center">
                {WEEKLY_MOODS.map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1.5">
                    <span
                      title={item.mood ?? 'No entry yet'}
                      className={`w-7 h-7 rounded-full ${item.color}`}
                    />
                    <span className="text-[10px] text-[#8D7F77]">{item.day}</span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[#7A6D66] leading-relaxed">
                5 entries this week · Most felt:{' '}
                <span className="font-medium text-[#8C4B52]">Grateful</span>
              </p>

              <Button
                type="button"
                variant="secondary"
                className="w-full rounded-xl bg-[#F5EFE8] hover:bg-[#EDE4DA] text-xs font-medium text-[#5E524C] cursor-pointer"
              >
                Log today&apos;s feeling
              </Button>
            </CardContent>
          </Card>

          {/* Community Promise Card */}
          <Card className="rounded-2xl border-0 bg-[#EEF2EA] shadow-none py-5">
            <CardContent className="px-5 space-y-2.5">
              <svg className="w-4 h-4 text-[#5E6856]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 4 6.5v5.5c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6.5L12 3Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-4" />
              </svg>
              <h3 className="font-serif text-base text-[#2E2623] leading-snug">
                A kinder corner of the internet.
              </h3>
              <p className="text-xs text-[#6B7464] leading-relaxed">
                Big feelings, small moments, and everything in between. Everyone belongs here. Let&apos;s keep it kind.
              </p>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-auto w-full justify-between px-0 text-xs font-medium text-[#4A5344] hover:text-[#2E2623] hover:bg-transparent pt-1 cursor-pointer"
              >
                <span>Our community promise</span>
                <span>→</span>
              </Button>
            </CardContent>
          </Card>

          <p className="text-center font-serif italic text-[11px] text-[#A69991]">
            Made for your everyday magic.
          </p>
        </aside>
      </div>

      {/* Enlarged Entry Composer Modal */}
      {isComposerOpen && (
        <div
          className="gsap-composer-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-gradient-to-br from-[#CFE0F5]/65 via-[#F7DFE0]/55 to-[#DCE8F7]/65"
        >
          <Card
            className="gsap-composer-card relative w-full max-w-lg max-h-[90vh] flex flex-col bg-white rounded-3xl border-[#EAE2D8] shadow-[0_20px_60px_rgba(59,49,44,0.12)] py-0 gap-0 overflow-hidden"
          >
            {/* Modal Header */}
            <div className="shrink-0 relative flex items-center justify-center px-6 py-3.5 border-b border-[#F2ECE4]">
              <h2 className="font-serif text-lg font-medium text-[#2E2623]">
                {editingPostId ? 'Edit entry' : 'Create entry'}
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
              {postError && (
                <div className="rounded-xl bg-[#F7DFE0]/70 border border-[#E8B4B9] px-3.5 py-2 text-xs text-[#8C4B52]">
                  {postError}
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
                    <video
                      src={mediaPreview.url}
                      controls
                      className="w-full max-h-48 bg-black"
                    />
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
              {/* Add to your entry bar */}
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
                disabled={isSavingPost || (!entryText.trim() && !mediaPreview)}
                onClick={handleShareEntry}
                className="w-full rounded-full bg-[#EA9FA7] hover:bg-[#E28D96] disabled:opacity-50 text-white text-sm font-medium py-2.5 cursor-pointer"
              >
                {isSavingPost ? 'Saving...' : editingPostId ? 'Save changes' : 'Share entry'}
              </Button>
            </div>

            {/* Discard Draft Confirmation */}
            {showDiscardConfirm && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#FAF6F0]/80 backdrop-blur-xs p-6">
                <div className="w-full max-w-xs rounded-2xl bg-white border border-[#EAE2D8] shadow-[0_12px_36px_rgba(59,49,44,0.12)] p-5 text-center space-y-3">
                  <h3 className="font-serif text-base text-[#2E2623]">
                    {editingPostId ? 'Discard edit?' : 'Discard this draft?'}
                  </h3>
                  <p className="text-xs text-[#7A6D66] leading-relaxed">
                    {editingPostId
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
                      onClick={resetComposer}
                      className="w-full rounded-full text-xs text-[#B85D67] hover:bg-[#F7DFE0]/50 cursor-pointer"
                    >
                      {editingPostId ? 'Discard edit' : 'Discard draft'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
      <ProfilePhotoModal
        photo={viewedPhoto}
        onClose={() => setViewedPhoto(null)}
      />
    </div>
  );
}
