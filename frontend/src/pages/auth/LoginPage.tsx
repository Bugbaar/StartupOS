import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loginUser, loginWithGoogle, clearError } from '../../features/authSlice';
import { validateEmail, validatePassword } from '../../utils/validation';
import { FormInput } from '../../components/ui/FormInput';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { Button } from '../../components/ui/Button';
import { Mail } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailCheck = validateEmail(email);
    const passwordCheck = validatePassword(password);

    if (!emailCheck.isValid || !passwordCheck.isValid) {
      setErrors({
        email: emailCheck.message,
        password: passwordCheck.message,
      });
      return;
    }

    dispatch(loginUser({ email, password }));
  };

  // Google sign in callback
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
      console.warn('VITE_GOOGLE_CLIENT_ID is not set; Google sign-in is disabled.');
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
            text: 'continue_with',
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
        console.warn('Google Identity Services script did not load.');
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col justify-between py-8 px-4 transition-colors font-sans">
      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center py-10">
        <div className="bg-white dark:bg-black p-8 sm:p-12 max-w-md w-full border border-slate-200/60 dark:border-zinc-800 rounded-xl shadow-sm transition-colors">
          {/* Main Titles */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Log in to account
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline transition-all">
                Sign up
              </Link>
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-rose-50/80 dark:bg-rose-950/30 border-l-4 border-rose-500 p-4 rounded-xl text-rose-800 dark:text-rose-400 text-xs space-y-2 border border-rose-100 dark:border-rose-950">
              <div className="flex items-center space-x-1.5 font-bold">
                <span className="text-sm font-semibold">✗</span>
                <span>Login Failed</span>
              </div>
              <p className="leading-relaxed">
                {error === 'Invalid email or password'
                  ? 'The email address or password you entered is incorrect.'
                  : error}
              </p>
              {error === 'Invalid email or password' && (
                <ul className="list-disc list-inside space-y-1 text-[11.5px] opacity-90 pl-1">
                  <li>Check for capitalization typos (Caps Lock).</li>
                  <li>Ensure you did not sign up via the Google button instead.</li>
                  <li>If you forgot your password, please contact support to reset.</li>
                </ul>
              )}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <FormInput
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({ ...errors, email: undefined });
              }}
              error={errors.email}
              icon={<Mail className="h-4.5 w-4.5 text-slate-400" />}
              placeholder="name@company.com"
              className="rounded-xl"
            />

            <PasswordInput
              label="Password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors({ ...errors, password: undefined });
              }}
              error={errors.password}
              placeholder="Enter your password"
              className="rounded-xl"
            />

            <Button
              type="submit"
              isLoading={isLoading}
              className="w-full rounded-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-slate-100 font-bold tracking-wide transition shadow-sm text-sm"
            >
              Sign In
            </Button>
          </form>

          {/* Social separator */}
          {hasGoogleClientId && (
            <>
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
            </>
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
