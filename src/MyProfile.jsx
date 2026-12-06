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
import EntryComposerModal from '@/components/EntryComposerModal';
import { createPost, deletePost, fetchPosts, updatePost } from '@/lib/posts';

const SHARED_ALBUMS = [
  {
    title: 'Little joys',
    meta: '8 shared entries · My circle',
    withLabel: 'With Bonbon Viwus',
    initials: 'BV',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Kitchen stories',
    meta: '5 shared entries · My circle',
    withLabel: 'With Jamie Chen',
    initials: 'JC',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Days together',
    meta: '11 shared entries · My circle',
    withLabel: 'With my circle',
    initials: 'MC',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
    image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?auto=format&fit=crop&w=600&q=80',
  },
];

export default function MyProfile({ currentUser, onNavigateHome, onLogout }) {
  const displayName = currentUser
    ? `${currentUser.firstName} ${currentUser.lastName}`.trim()
    : 'Kotone Kiyama';
  const firstName = currentUser?.firstName || 'Kotone';
  const handle = currentUser?.username ? `@${currentUser.username}` : '@nyan.kotone';

  const [activeTab, setActiveTab] = useState('My chapter');
  const [bio, setBio] = useState(
    'Finding joy in slow mornings, sweet treats, and the people who feel like home. Keeping the little moments here.'
  );
  const [bioSaved, setBioSaved] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [draftBio, setDraftBio] = useState(bio);
  const [copiedLink, setCopiedLink] = useState(false);
  const [entryText, setEntryText] = useState('');
  const [userPosts, setUserPosts] = useState([]);
  const [openMenuPostId, setOpenMenuPostId] = useState(null);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [viewedPhoto, setViewedPhoto] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    fetchPosts()
      .then((allPosts) => setUserPosts(allPosts.filter((p) => p.isOwner)))
      .catch(() => {});
  }, []);

  const handleQuickShare = async () => {
    if (!entryText.trim()) return;
    try {
      const created = await createPost({
        title: 'A little moment',
        body: entryText.trim(),
        feeling: 'Feeling grateful',
      });
      setUserPosts((prev) => [created, ...prev]);
      setEntryText('');
    } catch {
      // Ignore if request fails
    }
  };

  const handleSaveModalPost = async (payload) => {
    if (editingPost) {
      const updated = await updatePost(editingPost.id, {
        ...payload,
        image: payload.image ?? null,
        thumbnail: payload.thumbnail ?? null,
      });
      setUserPosts((prev) => prev.map((p) => (p.id === editingPost.id ? updated : p)));
    } else {
      const created = await createPost(payload);
      setUserPosts((prev) => [created, ...prev]);
    }
  };

  const handleDeleteUserPost = async (postId) => {
    setOpenMenuPostId(null);
    try {
      await deletePost(postId);
      setUserPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch {
      // Ignore if already deleted
    }
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.gsap-profile-item', {
          y: 16,
          opacity: 0,
          duration: 0.5,
          ease: 'power3.out',
        });
      });
    },
    { scope: containerRef }
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.gsap-profile-scroll').forEach((card) => {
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
    { scope: containerRef, dependencies: [userPosts.length] }
  );

  useGSAP(
    () => {
      if (!isEditingBio) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.gsap-modal-backdrop', {
          opacity: 0,
          duration: 0.25,
          ease: 'power2.out',
        });
        gsap.from('.gsap-modal-card', {
          y: 16,
          scale: 0.94,
          opacity: 0,
          duration: 0.35,
          ease: 'back.out(1.4)',
        });
      });
    },
    { scope: containerRef, dependencies: [isEditingBio] }
  );

  const navItems = [
    {
      label: 'My home',
      onClick: onNavigateHome,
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
      label: 'Friends',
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

  const handleCopyLink = () => {
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleOpenEditBio = () => {
    setDraftBio(bio);
    setIsEditingBio(true);
  };

  const handleSaveBio = () => {
    setBio(draftBio);
    setBioSaved(true);
    setIsEditingBio(false);
    setTimeout(() => setBioSaved(false), 1800);
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FAF6F0] text-[#3B312C]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-[#EAE2D8]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:grid lg:grid-cols-12 lg:gap-6">
          {/* Logo */}
          <button
            type="button"
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 shrink-0 lg:col-span-3 cursor-pointer text-left"
          >
            <img
              src="/images/Dear 日記 logo.png"
              alt="Dear 日記"
              className="h-14 w-auto object-contain"
            />
            <span className="font-['Lora',serif] text-xl font-medium tracking-tight text-[#2E2623]">
              Dear Nikki
            </span>
          </button>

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
              onEditProfile={handleOpenEditBio}
              onLogout={onLogout}
            />
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3 lg:sticky lg:top-22 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto no-scrollbar space-y-6">
          {/* Active Profile Pill */}
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-[#F7DFE0]">
            <Avatar className="size-10 border border-white">
              <AvatarImage src="/images/Kotone.jpg" alt="Kotone Kiyama" className="object-cover" />
              <AvatarFallback>KK</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-[#2E2623]">{displayName}</p>
              <p className="text-xs text-[#8C4B52]">Your little corner</p>
            </div>
          </div>

          {/* Primary Nav */}
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Button
                key={item.label}
                type="button"
                variant="ghost"
                onClick={item.onClick}
                className="w-full justify-start gap-3 px-4 py-2.5 h-auto rounded-xl text-sm text-[#5E524C] hover:bg-[#F3ECE3] cursor-pointer"
              >
                {item.icon}
                <span>{item.label}</span>
              </Button>
            ))}
          </nav>

          {/* My Diaries */}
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

        {/* Main Profile Area */}
        <main className="lg:col-span-9 space-y-6">
          {/* Profile Hero Card */}
          <Card className="gsap-profile-item bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] overflow-hidden py-0 gap-0">
            {/* Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[140px]">
              <div className="sm:col-span-8 bg-[#F7DFE0] p-6 sm:p-7 flex flex-col justify-center">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#B85D67] font-medium mb-1.5">
                  cheskek once said
                </p>
                <p className="font-serif text-xl sm:text-2xl text-[#6E363C] leading-snug">
                  Why do it today,
                  <br />
                  when you can do it tomorrow?
                </p>
              </div>
              <div className="sm:col-span-4 relative min-h-[110px]">
                <img
                  src="https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=700&q=80"
                  alt="Cherry blossoms"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Profile Header & Tabs */}
            <CardContent className="px-6 py-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setViewedPhoto({
                        src: '/images/Kotone.jpg',
                        name: displayName,
                        subtitle: handle,
                      })
                    }
                    aria-label="View profile photo"
                    className="rounded-full shrink-0 cursor-pointer hover:scale-105 transition-transform"
                  >
                    <Avatar className="size-18 border-4 border-white shadow-xs bg-white">
                      <AvatarImage src="/images/Kotone.jpg" alt={displayName} className="object-cover" />
                      <AvatarFallback>KK</AvatarFallback>
                    </Avatar>
                  </button>
                  <div>
                    <h1 className="font-serif text-2xl text-[#2E2623]">{displayName}</h1>
                    <p className="text-xs text-[#8D7F77] mt-0.5">
                      {handle} · I want biscoff cheskek, demanding ako
                    </p>
                    <p className="text-xs text-[#7A6D66] mt-1.5">
                      24 entries · 3 shared albums · 18 in my circle
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopyLink}
                    className="rounded-full border-[#EAE2D8] text-[#5E524C] hover:bg-[#FAF6F0] text-xs px-4 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                    <span>{copiedLink ? 'Copied!' : 'Copy profile link'}</span>
                  </Button>

                  <Button
                    type="button"
                    onClick={handleOpenEditBio}
                    className="rounded-full bg-[#EA9FA7] hover:bg-[#E28D96] text-white text-xs px-4 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" />
                    </svg>
                    <span>Edit profile</span>
                  </Button>
                </div>
              </div>

              {/* Bio placed right below the profile */}
              <div className="space-y-2">
                <p className="text-xs sm:text-sm text-[#5E524C] leading-relaxed max-w-2xl">
                  {bio}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {['Journaling', 'Baking', 'Slow days'].map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="rounded-full bg-[#F5EFE8] text-[#5E524C] border-0 font-normal text-[11px] px-2.5 py-0.5"
                    >
                      {tag}
                    </Badge>
                  ))}
                  {bioSaved && (
                    <span className="text-[11px] text-[#8C4B52] ml-1">Bio saved!</span>
                  )}
                </div>
              </div>

              <Separator className="bg-[#F2ECE4]" />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {['My chapter', 'Entries', 'Shared albums', 'My circle'].map((tab) => (
                    <Button
                      key={tab}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab(tab)}
                      className={`px-3.5 py-1.5 h-auto rounded-full text-xs font-medium cursor-pointer ${
                        activeTab === tab
                          ? 'bg-[#F7DFE0] text-[#8C4B52] hover:bg-[#F7DFE0] hover:text-[#8C4B52]'
                          : 'text-[#7A6D66] hover:text-[#3B312C] hover:bg-transparent'
                      }`}
                    >
                      {tab}
                    </Button>
                  ))}
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs text-[#8D7F77]">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path strokeLinecap="round" d="M8 11V7a4 4 0 1 1 8 0v4" />
                  </svg>
                  Your profile
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Albums & Entries */}
          <div className="space-y-5">
            {/* Memories we share */}
              <Card className="gsap-profile-item bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] py-5">
                <CardContent className="px-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-lg text-[#2E2623]">Memories we share</h2>
                      <p className="text-xs text-[#8D7F77] mt-0.5">
                        Entries from your circle, tucked into little collections.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-full border-[#E3A5AC] text-[#B85D67] hover:bg-[#FAF6F0] text-xs px-3.5 cursor-pointer shrink-0"
                    >
                      + New album
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {SHARED_ALBUMS.map((album) => (
                      <div key={album.title} className="space-y-2 cursor-pointer group">
                        <div className="overflow-hidden rounded-xl border border-[#EAE2D8]">
                          <img
                            src={album.image}
                            alt={album.title}
                            className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div>
                          <p className="font-serif text-sm text-[#2E2623]">{album.title}</p>
                          <p className="text-[11px] text-[#8D7F77]">{album.meta}</p>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setViewedPhoto({
                                  src: album.avatar,
                                  name: album.withLabel,
                                  subtitle: album.title,
                                })
                              }
                              aria-label={`View ${album.withLabel} photo`}
                              className="rounded-full cursor-pointer"
                            >
                              <Avatar className="size-4 border border-[#EAE2D8]">
                                <AvatarImage src={album.avatar} alt={album.withLabel} className="object-cover" />
                                <AvatarFallback className="text-[8px]">{album.initials}</AvatarFallback>
                              </Avatar>
                            </button>
                            <span className="text-[11px] text-[#7A6D66] truncate">{album.withLabel}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl bg-[#FAF6F0] px-3.5 py-2.5 text-[11px] text-[#7A6D66] flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 text-[#8D7F77] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" />
                      <circle cx="9.5" cy="7" r="3" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 19v-1a3.5 3.5 0 0 0-2.5-3.35M16.5 4.2a3 3 0 0 1 0 5.6" />
                    </svg>
                    <span>A shared album keeps the original author and audience with every entry.</span>
                  </div>
                </CardContent>
              </Card>

              {/* Pages from my diary */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg text-[#2E2623]">Pages from my diary</h2>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    className="h-auto px-0 text-xs text-[#7A6D66] hover:text-[#3B312C] hover:bg-transparent cursor-pointer"
                  >
                    <span>All audiences</span>
                    <span className="ml-1">▾</span>
                  </Button>
                </div>

                {/* Mini Composer */}
                <Card className="bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] py-4">
                  <CardContent className="px-5">
                    <div className="flex items-start gap-3">
                      <Avatar className="size-9 border border-[#EAE2D8] shrink-0">
                        <AvatarImage src="/images/Kotone.jpg" alt="Kotone" className="object-cover" />
                        <AvatarFallback>KK</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-serif italic text-sm text-[#B85D67]">Dear Nikki,</p>
                        <Textarea
                          rows={2}
                          readOnly
                          value={entryText}
                          onClick={() => {
                            setEditingPost(null);
                            setIsComposerOpen(true);
                          }}
                          onFocus={() => {
                            setEditingPost(null);
                            setIsComposerOpen(true);
                          }}
                          placeholder={`What's on your mind today, ${firstName}?`}
                          className="mt-1 min-h-0 border-0 shadow-none px-0 py-0 text-sm text-[#3B312C] placeholder:text-[#A69991] bg-transparent resize-none focus-visible:ring-0 cursor-pointer"
                        />
                      </div>
                    </div>

                    <Separator className="my-3 bg-[#F2ECE4]" />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-4 text-xs text-[#7A6D66]">
                        <button type="button" onClick={() => { setEditingPost(null); setIsComposerOpen(true); }} className="hover:text-[#3B312C] cursor-pointer">Photo</button>
                        <button type="button" onClick={() => { setEditingPost(null); setIsComposerOpen(true); }} className="hover:text-[#3B312C] cursor-pointer">Video</button>
                        <button type="button" onClick={() => { setEditingPost(null); setIsComposerOpen(true); }} className="hover:text-[#3B312C] cursor-pointer">Feeling</button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-[#7A6D66]">My circle ▾</span>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => { setEditingPost(null); setIsComposerOpen(true); }}
                          className="rounded-full bg-[#EA9FA7] hover:bg-[#E28D96] text-white text-xs px-4 cursor-pointer"
                        >
                          Share entry
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* User's Saved Posts */}
                {userPosts.map((post) => (
                  <Card key={post.id} className="gsap-profile-scroll bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] py-5">
                    <CardContent className="px-5 space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9 border border-[#EAE2D8]">
                            <AvatarImage src={post.avatar} alt={post.author} className="object-cover" />
                            <AvatarFallback>{post.initials}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium text-[#2E2623]">{post.author}</p>
                            <p className="text-[11px] text-[#8D7F77]">
                              {post.time} · {post.visibility}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {post.feeling && (
                            <Badge variant="secondary" className="rounded-full bg-[#EEF2EA] text-[#5E6856] border-0 font-normal text-[11px] px-3 py-1">
                              {post.feeling}
                            </Badge>
                          )}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setOpenMenuPostId((prev) => (prev === post.id ? null : post.id))}
                              className="text-[#8D7F77] hover:text-[#3B312C] text-xs px-1 cursor-pointer"
                            >
                              •••
                            </button>
                            {openMenuPostId === post.id && (
                              <div className="absolute right-0 mt-1.5 w-36 rounded-2xl bg-white border border-[#EAE2D8] shadow-[0_10px_28px_rgba(59,49,44,0.1)] p-1.5 z-30">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuPostId(null);
                                    setEditingPost(post);
                                    setIsComposerOpen(true);
                                  }}
                                  className="w-full text-left px-3 py-1.5 rounded-xl text-xs text-[#3B312C] hover:bg-[#FAF6F0] transition-colors cursor-pointer"
                                >
                                  Edit entry
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUserPost(post.id)}
                                  className="w-full text-left px-3 py-1.5 rounded-xl text-xs text-[#B85D67] hover:bg-[#F7DFE0]/50 transition-colors cursor-pointer"
                                >
                                  Delete entry
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-serif text-xl text-[#2E2623]">{post.title}</h3>
                        {post.body && (
                          <p className="text-xs sm:text-sm text-[#5E524C] mt-1.5 leading-relaxed">
                            {post.body}
                          </p>
                        )}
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
                          className="w-full h-64 object-cover rounded-xl cursor-pointer hover:opacity-95 transition-opacity"
                        />
                      )}

                      {post.thumbnail && (
                        <video
                          src={post.thumbnail}
                          controls
                          className="w-full max-h-64 rounded-xl bg-black"
                        />
                      )}

                      <div className="flex items-center justify-between pt-1 text-xs text-[#7A6D66]">
                        <div className="flex items-center gap-5">
                          <span>♡ {post.likes}</span>
                          <span>{post.comments} comments</span>
                        </div>
                        <span>Bookmark</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {/* Sample Diary Post */}
                <Card className="gsap-profile-scroll bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] py-5">
                  <CardContent className="px-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9 border border-[#EAE2D8]">
                          <AvatarImage src="/images/Kotone.jpg" alt="Kotone Kiyama" className="object-cover" />
                          <AvatarFallback>KK</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-[#2E2623]">{displayName}</p>
                          <p className="text-[11px] text-[#8D7F77]">
                            Today · My circle · I lob cheskeks
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="rounded-full bg-[#EEF2EA] text-[#5E6856] border-0 font-normal text-[11px] px-3 py-1">
                          Feeling happy
                        </Badge>
                        <span className="text-[#8D7F77] text-xs px-1">•••</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-serif text-xl text-[#2E2623]">A slice of happiness</h3>
                      <p className="text-xs sm:text-sm text-[#5E524C] mt-1.5 leading-relaxed">
                        Dear Nikki, a little café stop turned into the sweetest part of my day. Cheesecake, a sunny window, and nowhere to rush. More afternoons like this, please.
                      </p>
                    </div>

                    <img
                      src="https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80"
                      alt="A slice of happiness"
                      onClick={() =>
                        setViewedPhoto({
                          src: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80',
                          name: 'A slice of happiness',
                          subtitle: `By ${displayName}`,
                          fullSize: true,
                        })
                      }
                      className="w-full h-64 object-cover rounded-xl cursor-pointer hover:opacity-95 transition-opacity"
                    />

                    <div className="flex items-center justify-between pt-1 text-xs text-[#7A6D66]">
                      <div className="flex items-center gap-5">
                        <span>♡ 12</span>
                        <span>4 comments</span>
                      </div>
                      <span>Bookmark</span>
                    </div>
                  </CardContent>
                </Card>
          </div>
        </div>
        </main>
      </div>

      {/* Edit Bio Modal */}
      {isEditingBio && (
        <div
          className="gsap-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-gradient-to-br from-[#CFE0F5]/65 via-[#F7DFE0]/55 to-[#DCE8F7]/65"
          onClick={() => setIsEditingBio(false)}
        >
          <Card
            className="gsap-modal-card w-full max-w-sm bg-white rounded-3xl border-[#EAE2D8] shadow-[0_20px_60px_rgba(59,49,44,0.12)] py-6"
            onClick={(e) => e.stopPropagation()}
          >
            <CardContent className="px-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg text-[#2E2623]">A little about me</h2>
                  <p className="text-xs text-[#8D7F77] mt-0.5">
                    Let your circle get to know you.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingBio(false)}
                  aria-label="Close"
                  className="text-xs text-[#8D7F77] hover:text-[#3B312C] p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="relative">
                <Textarea
                  rows={4}
                  maxLength={160}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  className="rounded-xl bg-[#FAF6F0] border-[#EAE2D8] text-xs sm:text-sm text-[#3B312C] leading-relaxed resize-none pb-6 focus-visible:ring-[#F7DFE0] focus-visible:border-[#E3A5AC]"
                />
                <span className="absolute right-3 bottom-2 text-[10px] text-[#A69991]">
                  {draftBio.length} / 160
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-[#7A6D66]">
                <span className="inline-flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1" />
                    <circle cx="9.5" cy="7" r="3" />
                  </svg>
                  Visible to my circle
                </span>
                <span>▾</span>
              </div>

              <Button
                type="button"
                onClick={handleSaveBio}
                className="w-full rounded-full bg-[#EA9FA7] hover:bg-[#E28D96] text-white text-xs font-medium py-2.5 cursor-pointer"
              >
                Save bio
              </Button>

              <Separator className="bg-[#F2ECE4]" />

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A69991] mb-2">
                  My little loves
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['Journaling', 'Baking', 'Slow days'].map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="rounded-full bg-[#F5EFE8] text-[#5E524C] border-0 font-normal text-[11px] px-2.5 py-0.5"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      <EntryComposerModal
        key={editingPost?.id || (isComposerOpen ? 'new' : 'closed')}
        isOpen={isComposerOpen}
        editingPost={editingPost}
        displayName={displayName}
        firstName={firstName}
        onClose={() => {
          setIsComposerOpen(false);
          setEditingPost(null);
        }}
        onSave={handleSaveModalPost}
      />

      <ProfilePhotoModal
        photo={viewedPhoto}
        onClose={() => setViewedPhoto(null)}
      />
    </div>
  );
}
