import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { registerUser, loginWithGoogle, clearError } from '../../features/authSlice';
import { validateEmail, validatePassword, validateName } from '../../utils/validation';
import { FormInput } from '../../components/ui/FormInput';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { Button } from '../../components/ui/Button';
import { ArrowRight, ArrowLeft } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');

  const [errors, setErrors] = useState<{
    email?: string;
    firstName?: string;
    lastName?: string;
    password?: string;
  }>({});

  const [socialLoading, setSocialLoading] = useState(false);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error, isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/app/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const validateStep = (currentStep: number) => {
    const newErrors: any = {};
    if (currentStep === 1) {
      const emailCheck = validateEmail(email);
      if (!emailCheck.isValid) newErrors.email = emailCheck.message;
    } else if (currentStep === 2) {
      const firstCheck = validateName(firstName, 'First name');
      const lastCheck = validateName(lastName, 'Last name');
      if (!firstCheck.isValid) newErrors.firstName = firstCheck.message;
      if (!lastCheck.isValid) newErrors.lastName = lastCheck.message;
    } else if (currentStep === 3) {
      const passCheck = validatePassword(password);
      if (!passCheck.isValid) newErrors.password = passCheck.message;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(3)) return;

    dispatch(registerUser({ email, password, firstName, lastName }));
  };

  // Google sign up callback
  const handleGoogleCredentialResponse = (response: any) => {
    setSocialLoading(true);
    dispatch(loginWithGoogle({ token: response.credential })).then(() => {
      setSocialLoading(false);
    });
  };

  const hasGoogleClientId = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      return;
    }

    const initializeGoogle = () => {
      const client = (window as any).google;
      if (client) {
        client.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleCredentialResponse,
        });

        const target = document.getElementById('google-signin-btn');
        if (target) {
          client.accounts.id.renderButton(target, {
            theme: 'outline',
            size: 'large',
            text: 'signup_with',
            shape: 'pill',
            width: 250,
          });
        }
      }
    };

    if ((window as any).google) {
      initializeGoogle();
      return;
    }

    let attempts = 0;
    const interval = setInterval(() => {
      attempts += 1;
      if ((window as any).google) {
        initializeGoogle();
        clearInterval(interval);
      } else if (attempts >= 20) {
        clearInterval(interval);
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col justify-between py-8 px-4 transition-colors font-sans">
      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center py-10">
        <div className="bg-white dark:bg-black p-8 sm:p-12 max-w-xl w-full border border-slate-200/60 dark:border-zinc-800 rounded-2xl shadow-sm transition-colors">
          {/* Main Titles */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Create an account
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline transition-all">
                Log in
              </Link>
            </p>
          </div>

          {/* Timeline Step Indicator */}
          <div className="relative flex items-center justify-between mb-10 px-2">
            <div className="absolute left-6 right-6 top-4 border-t border-slate-100 dark:border-zinc-800/80 z-0" />
            
            {[
              { id: 1, label: 'Email Address' },
              { id: 2, label: 'Basic Info' },
              { id: 3, label: 'Password' }
            ].map((s) => (
              <div key={s.id} className="relative flex flex-col items-center z-10 w-1/3">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                    step >= s.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-black shadow-md'
                      : 'bg-slate-100 text-slate-400 dark:bg-zinc-900 dark:text-slate-500'
                  }`}
                >
                  {s.id}
                </div>
                <span
                  className={`mt-2 text-[10px] font-semibold text-center uppercase tracking-wider transition-colors duration-300 ${
                    step === s.id
                      ? 'text-slate-900 dark:text-white font-bold'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-rose-50/80 dark:bg-rose-950/30 border-l-4 border-rose-500 p-4 rounded-xl text-rose-800 dark:text-rose-400 text-xs space-y-2 border border-rose-100 dark:border-rose-950">
              <div className="flex items-center space-x-1.5 font-bold">
                <span className="text-sm font-semibold">✗</span>
                <span>Registration Failed</span>
              </div>
              <p className="leading-relaxed">{error}</p>
              {error.toLowerCase().includes('exist') && (
                <ul className="list-disc list-inside space-y-1 text-[11.5px] opacity-90 pl-1">
                  <li>Try logging in using this email address instead.</li>
                  <li>If you signed up with Google, use the Google button below.</li>
                </ul>
              )}
            </div>
          )}

          {/* Wizard Forms */}
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Step 1: Email */}
            {step === 1 && (
              <div className="space-y-4 animate-fade-in">
                <FormInput
                  label="What's your email?"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  error={errors.email}
                  placeholder="Enter your email address"
                  className="rounded-xl border-slate-200 dark:border-zinc-800"
                />
                <Button
                  type="button"
                  onClick={handleNext}
                  className="w-full rounded-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-slate-100 font-bold tracking-wide transition shadow-sm text-sm"
                >
                  <span>Next</span>
                </Button>
              </div>
            )}

            {/* Step 2: Name details */}
            {step === 2 && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-2 gap-4">
                  <FormInput
                    label="First Name"
                    required
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (errors.firstName) setErrors({ ...errors, firstName: undefined });
                    }}
                    error={errors.firstName}
                    placeholder="Jane"
                    className="rounded-xl"
                  />
                  <FormInput
                    label="Last Name"
                    required
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (errors.lastName) setErrors({ ...errors, lastName: undefined });
                    }}
                    error={errors.lastName}
                    placeholder="Founder"
                    className="rounded-xl"
                  />
                </div>

                <div className="flex gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 rounded-full border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900 text-sm font-bold text-slate-700 dark:text-slate-300 py-3 transition"
                  >
                    Back
                  </button>
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 rounded-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-black font-bold tracking-wide transition"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Password & Submit */}
            {step === 3 && (
              <div className="space-y-4 animate-fade-in">
                <PasswordInput
                  label="Create your password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                  }}
                  error={errors.password}
                  placeholder="At least 6 characters"
                  className="rounded-xl"
                />
                
                <div className="flex gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 rounded-full border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900 text-sm font-bold text-slate-700 dark:text-slate-300 py-3 transition"
                  >
                    Back
                  </button>
                  <Button
                    type="submit"
                    isLoading={isLoading}
                    className="flex-1 rounded-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold tracking-wide transition shadow-md"
                  >
                    Create Account
                  </Button>
                </div>
              </div>
            )}

          </form>

          {/* Social separator */}
          {step === 1 && hasGoogleClientId && (
            <div className="space-y-6">
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100 dark:border-zinc-800"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white dark:bg-black px-4 text-slate-400 font-bold tracking-wider">OR</span>
                </div>
              </div>

              {/* Social Login buttons */}
              <div className="flex justify-center flex-col items-center space-y-4">
                <div id="google-signin-btn"></div>
                {socialLoading && (
                  <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
                    <LoaderIcon />
                    <span>Authenticating Google session...</span>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-400 dark:text-slate-500 py-4 border-t border-slate-100 dark:border-zinc-900/40">
        Built by the BugBaar Global Community.
      </footer>
    </div>
  );
};

const LoaderIcon = () => (
  <svg className="animate-spin h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);
