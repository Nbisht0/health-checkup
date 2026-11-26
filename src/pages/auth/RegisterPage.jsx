import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/caregiver/dashboard" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage('');

    if (name.trim().length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage(
        'Password must include at least one uppercase letter, one lowercase letter, and one number.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      navigate('/caregiver/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <Card padding="p-6 sm:p-8">
        <div className="space-y-2 mb-6">
          <h1 className="text-2xl font-semibold text-[#18222D]">Create Caregiver Account</h1>
          <p className="text-sm text-[#475569]">
            Set up your caregiver account to manage patient profiles and family circles.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reg-name" className="block text-sm font-medium text-[#18222D]">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Clara Holloway"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-[#18222D] text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-sm font-medium text-[#18222D]">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="clara@example.com"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-[#18222D] text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-phone" className="block text-sm font-medium text-[#18222D]">
              Phone Number <span className="text-[#64748B] font-normal">(optional)</span>
            </label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 234 5678"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-[#18222D] text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-password" className="block text-sm font-medium text-[#18222D]">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8+ chars with uppercase, lowercase, and number"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-[#18222D] text-sm focus:border-[#0F766E] focus:outline-none"
            />
            <p className="text-xs text-[#64748B]">
              Minimum 8 characters with uppercase, lowercase, and a number.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#18222D]">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-[#18222D] text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          <Button type="submit" className="w-full" size="lg" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <p className="mt-6 pt-5 border-t border-[#E5E2DC] text-sm text-center text-[#475569]">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-[#0F766E] hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
