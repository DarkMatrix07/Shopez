import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LockKeyhole, Mail, UserRound } from 'lucide-react';

const INITIAL_VALUES = {
  name: '',
  email: '',
  password: '',
};

export default function AuthForm({ mode, onSubmit, error }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === 'register';
  const title = isRegister ? 'Create an account' : 'Welcome back';
  const submitLabel = isRegister ? 'Create account' : 'Sign in';
  const alternate = useMemo(
    () =>
      isRegister
        ? { label: 'Already have an account?', action: 'Sign in', to: '/login' }
        : { label: "Don't have an account?", action: 'Register', to: '/register' },
    [isRegister],
  );

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = isRegister
        ? values
        : { email: values.email, password: values.password };
      await onSubmit(payload);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-art" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?auto=format&fit=crop&w=1200&q=80"
          alt=""
        />
        <div className="auth-art-copy">
          <p className="eyebrow">ShopEZ</p>
          <h1>Shop smarter, order easier.</h1>
          <p>Browse products, add to cart, and track your orders from one place.</p>
        </div>
      </div>

      <div className="auth-panel">
        <h2>{title}</h2>
        <p className="form-intro">
          {isRegister
            ? 'Create an account to start shopping.'
            : 'Sign in to continue shopping.'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister ? (
            <label>
              <span className="inline-flex items-center gap-2">
                <UserRound aria-hidden="true" size={15} />
                Name
              </span>
              <input
                autoComplete="name"
                name="name"
                onChange={updateField}
                placeholder="Your name"
                required
                type="text"
                value={values.name}
              />
            </label>
          ) : null}

          <label>
            <span className="inline-flex items-center gap-2">
              <Mail aria-hidden="true" size={15} />
              Email
            </span>
            <input
              autoComplete="email"
              name="email"
              onChange={updateField}
              placeholder="you@example.com"
              required
              type="email"
              value={values.email}
            />
          </label>

          <label>
            <span className="inline-flex items-center gap-2">
              <LockKeyhole aria-hidden="true" size={15} />
              Password
            </span>
            <input
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={6}
              name="password"
              onChange={updateField}
              placeholder="At least 6 characters"
              required
              type="password"
              value={values.password}
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="button button-primary full-width" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Please wait...' : submitLabel}
          </button>
        </form>

        <p className="auth-switch">
          {alternate.label} <Link to={alternate.to}>{alternate.action}</Link>
        </p>
      </div>
    </section>
  );
}
