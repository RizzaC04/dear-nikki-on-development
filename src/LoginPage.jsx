import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useGoogleLogin } from '@react-oauth/google';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Alert } from '@/components/ui/alert';
import { authenticate } from '@/lib/auth';

const LOGIN_SLIDES = [
  '/images/img_login.jpg',
  '/images/img2_login.jpg',
  '/images/img3_login.jpg',
  '/images/img4_login.jpg',
];

export default function LoginPage({ onLoginSuccess, onSwitchToSignUp, authError = '' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (authError) setError(authError);
  }, [authError]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.gsap-login-hero', {
          y: 20,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
        });
        gsap.from('.gsap-login-item', {
          y: 14,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power2.out',
        });

        const slides = gsap.utils.toArray('.gsap-login-slide');
        if (slides.length > 0) {
          gsap.set(slides, { opacity: 0, scale: 1.12, xPercent: -2 });
          gsap.set(slides[0], { opacity: 0.6 });

          const tl = gsap.timeline({ repeat: -1 });
          slides.forEach((slide, i) => {
            const nextSlide = slides[(i + 1) % slides.length];
            const panX = i % 2 === 0 ? 2 : -2;
            const nextStartX = (i + 1) % 2 === 0 ? -2 : 2;

            tl.to(slide, {
              xPercent: panX,
              scale: 1.06,
              duration: 5,
              ease: 'none',
            })
              .set(nextSlide, { xPercent: nextStartX, scale: 1.12 }, '>-1.2')
              .to(
                nextSlide,
                { opacity: 0.6, duration: 1.2, ease: 'power2.inOut' },
                '<'
              )
              .to(
                slide,
                { opacity: 0, duration: 1.2, ease: 'power2.inOut' },
                '<'
              );
          });
        }
      });
    },
    { scope: containerRef }
  );

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsSubmitting(true);
      try {
        const user = await authenticate('google', {
          accessToken: tokenResponse.access_token,
        });
        setError('');
        setEmail(user.email || 'Google account');
        setSubmitted(true);
        onLoginSuccess?.(user);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setIsSubmitting(false);
      }
    },
    onError: () => {
      setError('Google Sign-In failed. Please try again.');
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email and password.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const user = await authenticate('login', {
        identifier: email,
        password,
        rememberMe,
      });
      setSubmitted(true);
      onLoginSuccess?.(user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-[#FAF6F0] text-[#3B312C]">
      {/* Left Visual Panel */}
      <div className="relative hidden md:flex flex-col items-center justify-center overflow-hidden bg-[#3B312C] p-10 text-white">
        {LOGIN_SLIDES.map((src, index) => (
          <img
            key={src}
            src={src}
            alt={`Cozy diary journaling ${index + 1}`}
            className="gsap-login-slide absolute inset-0 h-full w-full object-cover opacity-60 will-change-transform"
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-[#2E2623]/80 via-[#2E2623]/35 to-[#2E2623]/50" />

        <div className="gsap-login-hero relative z-10 max-w-sm text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#F7DFE0] font-medium">
            Share even the littlest moments with me.
          </p>
          <h2 className="font-serif text-3xl leading-snug text-white">
            A little life, a lovely story.
          </h2>
          <p className="text-sm text-[#FAF6F0]/85 leading-relaxed">
            Make room for the moments that make you, you. Capture quiet mornings,
            sweet memories, and everyday magic.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="min-h-screen bg-white flex flex-col justify-center items-center px-6 py-6 sm:px-12">
        <div className="w-full max-w-sm">
          {/* Top brand logo */}
          <div className="gsap-login-item flex justify-center mb-2">
            <img
              src="/images/Dear 日記 logo.png"
              alt="Dear 日記 logo"
              className="h-45 w-auto object-contain"
            />
          </div>

          <div className="gsap-login-item text-center mb-5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#B85D67] font-medium mb-1">
              MAKE YOUR SWEET MOMENTS LAST FOREVER
            </p>
            <h1 className="text-xl font-semibold text-[#2E2623] tracking-tight">
              Welcome back
            </h1>
            <p className="text-xs text-[#8D7F77] mt-0.5">
              A cheesecake for thought.
            </p>
          </div>

          {submitted ? (
            <div className="rounded-2xl bg-[#F7DFE0]/60 border border-[#EFC8CC] p-5 text-center">
              <p className="text-sm font-medium text-[#8C4B52]">
                Welcome back, {email}
              </p>
              <p className="text-xs text-[#7A6D66] mt-1">
                Your diary is ready for today&apos;s chapter.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSubmitted(false);
                  setPassword('');
                }}
                className="mt-4 bg-white text-[#8C4B52] border-[#EFC8CC] hover:bg-[#FAF6F0]"
              >
                Sign in with another account
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="gsap-login-item space-y-3" noValidate>
              {error && (
                <Alert className="rounded-xl bg-[#F7DFE0]/70 border-[#E8B4B9] px-3.5 py-2 text-xs text-[#8C4B52]">
                  {error}
                </Alert>
              )}

              <div>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email or username"
                  aria-label="Email or username"
                  className="h-11 rounded-2xl bg-[#FAF6F0] border-[#EAE2D8] px-4 text-sm text-[#3B312C] placeholder:text-[#A69991] focus-visible:bg-white focus-visible:border-[#E3A5AC] focus-visible:ring-[#F7DFE0]"
                />
              </div>

              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  className="h-11 rounded-2xl bg-[#FAF6F0] border-[#EAE2D8] px-4 pr-16 text-sm text-[#3B312C] placeholder:text-[#A69991] focus-visible:bg-white focus-visible:border-[#E3A5AC] focus-visible:ring-[#F7DFE0]"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[#8D7F77] hover:text-[#3B312C] hover:bg-transparent cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </Button>
              </div>

              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember-me"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
                    className="border-[#D8CEC3] data-checked:bg-[#EA9FA7] data-checked:border-[#EA9FA7]"
                  />
                  <Label
                    htmlFor="remember-me"
                    className="text-xs font-normal text-[#7A6D66] cursor-pointer"
                  >
                    Keep me signed in
                  </Label>
                </div>
                <a
                  href="#forgot"
                  onClick={(e) => e.preventDefault()}
                  className="text-xs text-[#B85D67] hover:text-[#8C4B52] transition-colors"
                >
                  Forgot password?
                </a>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full rounded-full bg-[#EA9FA7] hover:bg-[#E28D96] active:bg-[#D97E88] text-white cursor-pointer"
              >
                {isSubmitting ? 'Signing in…' : 'Open my diary'}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isSubmitting}
                onClick={() => googleLogin()}
                className="w-full rounded-full bg-white hover:bg-[#FAF6F0] text-[#3B312C] border-[#EAE2D8] cursor-pointer gap-2.5"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google
              </Button>
            </form>
          )}

          <div className="mt-5 space-y-4">
            <Separator className="bg-[#F2ECE4]" />
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => onSwitchToSignUp?.()}
              className="w-full rounded-full bg-white hover:bg-[#FAF6F0] text-[#B85D67] hover:text-[#8C4B52] border-[#E3A5AC] cursor-pointer"
            >
              Start your first diary
            </Button>
          </div>

          <footer className="mt-4 text-center text-[11px] text-[#A69991]">
            <a
              href="#about"
              onClick={(e) => e.preventDefault()}
              className="hover:text-[#7A6D66] transition-colors"
            >
              About
            </a>
            <span className="mx-2">·</span>
            <a
              href="#guidelines"
              onClick={(e) => e.preventDefault()}
              className="hover:text-[#7A6D66] transition-colors"
            >
              Community guidelines
            </a>
          </footer>
        </div>
      </div>
    </div>
  );
}
