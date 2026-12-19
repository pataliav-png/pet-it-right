import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, MapPin, User } from 'lucide-react';
import { POPULAR_CITIES } from '../data/community';
import { AuthUser } from '../types';
import { AuthError, ConfirmEmailError, isCloudAuth, logIn, signUp } from '../lib/auth';
import { Button, Callout, Field, Modal, TabPanel, Tabs } from './ui';

export type AuthMode = 'login' | 'signup';

export function formatCityName(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

interface AuthModalProps {
  initialMode: AuthMode;
  reasonBanner?: string;
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode,
  reasonBanner,
  onClose,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const identifier = email.trim().toLowerCase();
    if (mode === 'signup' && (!identifier.includes('@') || !identifier.includes('.'))) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'login' && identifier.length < 2) {
      setError('Please enter your name or email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const cleanName = name.trim();
        const cleanCity = formatCityName(city);
        if (cleanName.length < 2) {
          setError('Please enter your full name.');
          return;
        }
        if (cleanCity.length < 2) {
          setError('Please enter your city / location so we can add you to your city’s dog community.');
          return;
        }
        onAuthenticated(await signUp({ name: cleanName, email: identifier, city: cleanCity, password }));
      } else {
        onAuthenticated(await logIn(identifier, password));
      }
    } catch (err) {
      if (err instanceof ConfirmEmailError) {
        setNotice(err.message);
        setMode('login');
        setPassword('');
      } else if (err instanceof AuthError) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      onClose={onClose}
      title={mode === 'signup' ? 'Create your account' : 'Welcome back'}
      size="sm"
      closeLabel="Close sign-in dialog"
    >
      {reasonBanner && (
        <Callout tone="info" style={{ marginBottom: 'var(--space-4)' }}>
          {reasonBanner}
        </Callout>
      )}
      {notice && (
        <Callout tone="success" role="status" style={{ marginBottom: 'var(--space-4)' }}>
          {notice}
        </Callout>
      )}

      <Tabs
        id="auth-mode"
        aria-label="Account"
        block
        value={mode}
        onChange={(next) => {
          setMode(next);
          setError('');
        }}
        items={[
          { id: 'login', label: 'Log in' },
          { id: 'signup', label: 'Sign up' },
        ]}
      />

      <TabPanel tabsId="auth-mode" value={mode} className="auth-form-panel">
        <form onSubmit={handleSubmit} className="auth-form" noValidate={false}>
          {mode === 'signup' && (
            <>
              <Field label="Your name" icon={<User size={15} />}>
                <input
                  className="form-input"
                  placeholder="e.g. Aarav Patel"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Field>

              <Field
                label="Your city"
                icon={<MapPin size={15} />}
                hint="You’ll automatically join your city’s dog community."
                hintTone="brand"
              >
                <input
                  className="form-input"
                  list="popular-cities-list"
                  placeholder="e.g. Mumbai, Bengaluru, Delhi NCR…"
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </Field>
              <datalist id="popular-cities-list">
                {POPULAR_CITIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </>
          )}

          <Field
            label={mode === 'signup' || isCloudAuth ? 'Email address' : 'Name or email address'}
            icon={<Mail size={15} />}
          >
            <input
              type={mode === 'signup' ? 'email' : 'text'}
              className="form-input"
              placeholder={mode === 'signup' || isCloudAuth ? 'you@example.com' : 'Your name or you@example.com'}
              autoComplete={mode === 'signup' ? 'email' : 'username'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>

          <Field
            label="Password"
            icon={<Lock size={15} />}
            trailing={
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                aria-pressed={showPass}
              >
                {showPass ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
              </Button>
            }
          >
            <input
              type={showPass ? 'text' : 'password'}
              className="form-input"
              placeholder="At least 6 characters"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>

          {error && <Callout tone="danger">{error}</Callout>}

          <Button type="submit" block size="lg" disabled={submitting}>
            {submitting
              ? 'Please wait…'
              : mode === 'signup'
                ? 'Create account & join city community'
                : 'Log in & continue'}
          </Button>
        </form>
      </TabPanel>
    </Modal>
  );
};
