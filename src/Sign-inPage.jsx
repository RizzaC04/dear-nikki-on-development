import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert } from '@/components/ui/alert';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { authenticate } from '@/lib/auth';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 100 }, (_, i) => String(CURRENT_YEAR - i));

export default function SignInPage({ onSignUpSuccess, onSwitchToLogin }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    birthMonth: '',
    birthDay: '',
    birthYear: '',
    email: '',
    contactNumber: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const containerRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.gsap-signup-card', {
          y: 18,
          scale: 0.98,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
        });
      });
    },
    { scope: containerRef }
  );

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSelectChange = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.username.trim() ||
      !form.birthMonth ||
      !form.birthDay ||
      !form.birthYear ||
      !form.email.trim() ||
      !form.contactNumber.trim() ||
      !form.password.trim()
    ) {
      setError('Please fill in all required fields to create your diary.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const user = await authenticate('signup', form);
      onSignUpSuccess?.(user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'h-10 rounded-2xl bg-white border-[#D8CEC3] px-4 text-sm text-[#3B312C] placeholder:text-[#A69991] focus-visible:border-[#E3A5AC] focus-visible:ring-[#F7DFE0]';

  const selectTriggerClass =
    'h-10 w-full rounded-2xl bg-white border-[#D8CEC3] px-3.5 text-sm text-[#3B312C] focus-visible:border-[#E3A5AC] focus-visible:ring-[#F7DFE0]';

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FAF6F0] text-[#3B312C] flex flex-col items-center justify-center px-4 py-6 sm:px-6">
      <Card className="gsap-signup-card w-full max-w-lg rounded-3xl border-[#EAE2D8] bg-white shadow-[0_8px_30px_rgba(59,49,44,0.04)] py-6 sm:py-8">
        <CardHeader className="px-6 sm:px-8 pb-4 space-y-3">
          {/* Top Back Button & Brand */}
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onSwitchToLogin?.()}
              aria-label="Back to login"
              className="-ml-2 rounded-full text-[#5E524C] hover:bg-[#FAF6F0] cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </Button>
            <img
              src="/images/Dear 日記 logo.png"
              alt="Dear 日記 logo"
              className="h-12 w-auto object-contain"
            />
            <div className="w-9" />
          </div>

          <div>
            <CardTitle className="text-xl sm:text-2xl font-semibold text-[#2E2623] tracking-tight">
              Get started on Dear Nikki
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm text-[#7A6D66] mt-1 leading-relaxed">
              Create your little corner to capture everyday moments and share them with your circle.
            </CardDescription>
            <p className="text-[11px] text-[#A69991] mt-1.5">
              All fields are required unless marked optional.
            </p>
          </div>
        </CardHeader>

        <CardContent className="px-6 sm:px-8">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <Alert className="bg-[#F7DFE0]/70 border-[#E8B4B9] px-4 py-2.5 text-xs text-[#8C4B52]">
                {error}
              </Alert>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#3B312C]">
                Name
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  type="text"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={handleChange('firstName')}
                  placeholder="First name"
                  aria-label="First name"
                  className={inputClass}
                />
                <Input
                  type="text"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={handleChange('lastName')}
                  placeholder="Last name"
                  aria-label="Last name"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Username */}
            <div className="space-y-1.5">
              <Label
                htmlFor="username"
                className="text-xs font-semibold text-[#3B312C]"
              >
                Username
              </Label>
              <Input
                id="username"
                type="text"
                autoComplete="username"
                value={form.username}
                onChange={handleChange('username')}
                placeholder="Choose a username"
                className={inputClass}
              />
            </div>

            {/* Birthday */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#3B312C]">
                Birthday
              </Label>
              <div className="grid grid-cols-3 gap-2.5">
                <Select
                  value={form.birthMonth}
                  onValueChange={handleSelectChange('birthMonth')}
                >
                  <SelectTrigger aria-label="Birth month" className={selectTriggerClass}>
                    <SelectValue placeholder="Month" />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={form.birthDay}
                  onValueChange={handleSelectChange('birthDay')}
                >
                  <SelectTrigger aria-label="Birth day" className={selectTriggerClass}>
                    <SelectValue placeholder="Day" />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={form.birthYear}
                  onValueChange={handleSelectChange('birthYear')}
                >
                  <SelectTrigger aria-label="Birth year" className={selectTriggerClass}>
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map((y) => (
                      <SelectItem key={y} value={y}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Email & Contact Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="signup-email"
                  className="text-xs font-semibold text-[#3B312C]"
                >
                  Email address
                </Label>
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="Email address"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="contactNumber"
                  className="text-xs font-semibold text-[#3B312C]"
                >
                  Contact number
                </Label>
                <Input
                  id="contactNumber"
                  type="tel"
                  autoComplete="tel"
                  value={form.contactNumber}
                  onChange={handleChange('contactNumber')}
                  placeholder="Mobile number"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label
                htmlFor="signup-password"
                className="text-xs font-semibold text-[#3B312C]"
              >
                Password
              </Label>
              <div className="relative">
                <Input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder="Password"
                  className={`${inputClass} pr-16`}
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
              <p className="text-[11px] text-[#A69991]">
                Use at least 8 characters.
              </p>
            </div>

            {/* Terms Notice */}
            <p className="text-[11px] text-[#8D7F77] leading-relaxed">
              By tapping Submit, you agree to create an account and to Dear Nikki&apos;s{' '}
              <a href="#terms" onClick={(e) => e.preventDefault()} className="text-[#B85D67] hover:underline">
                Terms
              </a>
              ,{' '}
              <a href="#privacy" onClick={(e) => e.preventDefault()} className="text-[#B85D67] hover:underline">
                Privacy Policy
              </a>
              , and{' '}
              <a href="#guidelines" onClick={(e) => e.preventDefault()} className="text-[#B85D67] hover:underline">
                Community Guidelines
              </a>
              .
            </p>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full rounded-full bg-[#EA9FA7] hover:bg-[#E28D96] active:bg-[#D97E88] text-white cursor-pointer"
              >
                {isSubmitting ? 'Creating your diary…' : 'Submit'}
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => onSwitchToLogin?.()}
                className="w-full rounded-full bg-[#F5EFE8] hover:bg-[#EDE4DA] text-[#3B312C] cursor-pointer"
              >
                I already have an account
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
