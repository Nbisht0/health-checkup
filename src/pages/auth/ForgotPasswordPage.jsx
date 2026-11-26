import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [validationError, setValidationError] = useState('');
  const [stageNotice, setStageNotice] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setStageNotice(false);

    if (!email.trim() || !email.includes('@')) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    setValidationError('');
    setStageNotice(true);
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <Card padding="p-6 sm:p-8">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E] hover:underline mb-5"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Sign In</span>
        </Link>

        <div className="space-y-2 mb-6">
          <h1 className="text-2xl font-semibold text-[#18222D]">Reset Password</h1>
          <p className="text-sm text-[#475569]">
            Enter the email address associated with your caregiver account.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reset-email" className="block text-sm font-medium text-[#18222D]">
              Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="caregiver@example.com"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D6D2C9] bg-white text-[#18222D] text-sm focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          {validationError ? (
            <p role="alert" className="text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
              {validationError}
            </p>
          ) : null}

          {stageNotice ? (
            <div
              role="status"
              className="flex items-start gap-2.5 text-sm text-[#18222D] bg-[#F1EFE9] border border-[#D6D2C9] rounded-xl p-3.5"
            >
              <Info className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">Stage 1 Frontend Screen</p>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Password reset email workflows will be implemented alongside Stage 2 backend authentication.
                </p>
              </div>
            </div>
          ) : null}

          <Button type="submit" className="w-full" size="lg">
            Request Reset Link
          </Button>
        </form>
      </Card>
    </div>
  );
}
