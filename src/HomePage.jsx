import { useRef, useState } from 'react';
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

export default function HomePage({ onOpenProfile }) {
  const [activeNav, setActiveNav] = useState('My home');
  const [activeTab, setActiveTab] = useState('Following');
  const [entryText, setEntryText] = useState('');
  const containerRef = useRef(null);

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
        });

        gsap.utils.toArray('.gsap-feed-card').forEach((card) => {
          gsap.from(card, {
            y: 24,
            opacity: 0,
            duration: 0.55,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 90%',
              once: true,
            },
          });
        });
      });
    },
    { scope: containerRef }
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

            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="Open my profile"
              className="rounded-full cursor-pointer"
            >
              <Avatar className="size-8 border border-[#EAE2D8]">
                <AvatarImage src="/images/Kotone.jpg" alt="Kotone Kiyama" className="object-cover" />
                <AvatarFallback>KK</AvatarFallback>
              </Avatar>
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column Layout */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
              <p className="text-sm font-medium text-[#2E2623]">Kotone Kiyama</p>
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
                    value={entryText}
                    onChange={(e) => setEntryText(e.target.value)}
                    placeholder="What's on your mind today, Kotone?"
                    className="mt-1 min-h-12 border-0 bg-transparent px-0 py-1 text-sm text-[#3B312C] placeholder:text-[#A69991] shadow-none resize-none focus-visible:ring-0"
                  />
                </div>
              </div>

              <Separator className="my-3 bg-[#F2ECE4]" />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#7A6D66]">
                  <Button type="button" variant="ghost" size="xs" className="text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <circle cx="8.5" cy="10.5" r="1.5" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 15-5-5L5 19" />
                    </svg>
                    <span>Photo</span>
                  </Button>
                  <Button type="button" variant="ghost" size="xs" className="text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="6" width="13" height="12" rx="2" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m16 10 5-3v10l-5-3v-4Z" />
                    </svg>
                    <span>Video</span>
                  </Button>
                  <Button type="button" variant="ghost" size="xs" className="text-[#7A6D66] hover:text-[#3B312C] hover:bg-[#FAF6F0] cursor-pointer">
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
                    onClick={() => setEntryText('')}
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
          {SAMPLE_POSTS.map((post) =>
            post.type === 'photo' ? (
              <Card
                key={post.id}
                className="gsap-feed-card bg-white rounded-2xl border-[#EAE2D8] shadow-[0_2px_12px_rgba(59,49,44,0.03)] py-5"
              >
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
                        <Badge
                          variant="secondary"
                          className="rounded-full bg-[#EEF2EA] text-[#5E6856] text-[11px] font-normal px-3 py-1"
                        >
                          {post.feeling}
                        </Badge>
                      )}
                      <Button type="button" variant="ghost" size="icon-xs" className="text-[#8D7F77] hover:text-[#3B312C] cursor-pointer">
                        •••
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-serif text-xl text-[#2E2623]">{post.title}</h2>
                    <p className="text-xs sm:text-sm text-[#5E524C] mt-1.5 leading-relaxed">
                      {post.body}
                    </p>
                  </div>

                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-64 sm:h-72 object-cover rounded-xl"
                  />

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
    </div>
  );
}
