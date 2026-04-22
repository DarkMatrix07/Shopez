import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const categories = [
  {
    title: 'Daily tech',
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Carry essentials',
    image:
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Home upgrades',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
  },
];

const proofPoints = [
  { icon: Truck, label: 'Delivery estimates on every order' },
  { icon: PackageCheck, label: 'Cart, checkout, and tracking in one flow' },
  { icon: ShieldCheck, label: 'Secure accounts for customers and admins' },
];

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const firstName = user?.name?.split(' ')[0];

  return (
    <div className="bg-stone-50">
      <section className="relative min-h-[calc(82svh-64px)] overflow-hidden bg-stone-950">
        <img
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
          src="https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?auto=format&fit=crop&w=1800&q=85"
          alt=""
        />
        <div className="absolute inset-0 bg-image-vignette" />
        <div className="relative z-10 flex min-h-[calc(82svh-64px)] items-center px-5 py-16 sm:px-8 lg:px-10">
          <div className="animate-hero-in max-w-2xl text-white">
            <p className="mb-4 text-sm font-semibold uppercase text-stone-100">ShopEZ</p>
            {isAuthenticated ? (
              <>
                <h1 className="mb-5 text-5xl font-semibold leading-none text-white sm:text-6xl lg:text-7xl">
                  Welcome back, {firstName}.
                </h1>
                <p className="max-w-xl text-lg leading-8 text-stone-100">
                  Pick up where you left off, review your cart, and track delivery from one clean workspace.
                </p>
                <div className="hero-actions">
                  <Link className="button button-primary" to="/catalog">
                    Continue shopping
                    <ArrowRight aria-hidden="true" size={17} />
                  </Link>
                  <Link
                    className="button border-white/40 bg-white/10 text-white hover:border-white hover:text-white"
                    to="/orders"
                  >
                    Track orders
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h1 className="mb-5 text-5xl font-semibold leading-none text-white sm:text-6xl lg:text-7xl">
                  A sharper way to shop everyday essentials.
                </h1>
                <p className="max-w-xl text-lg leading-8 text-stone-100">
                  Browse practical products, build a cart fast, and follow each order until it reaches your door.
                </p>
                <div className="hero-actions">
                  <Link className="button button-primary" to="/register">
                    Start shopping
                    <ArrowRight aria-hidden="true" size={17} />
                  </Link>
                  <Link
                    className="button border-white/40 bg-white/10 text-white hover:border-white hover:text-white"
                    to="/login"
                  >
                    Sign in
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-16">
        <div>
          <p className="eyebrow">Browse by intent</p>
          <h2 className="max-w-md">Everything is arranged to help customers decide faster.</h2>
          <p className="max-w-lg text-stone-600">
            The store feels more curated than crowded, with strong product imagery and direct actions.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {categories.map((category) => (
            <Link
              className="group relative min-h-56 overflow-hidden rounded-lg bg-stone-950 no-underline shadow-sm shadow-stone-950/10"
              key={category.title}
              to="/catalog"
            >
              <img
                className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105"
                src={category.image}
                alt=""
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <strong className="block text-lg font-semibold">{category.title}</strong>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-stone-100">
                  Explore <ArrowRight aria-hidden="true" size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-0 px-5 sm:px-8 md:grid-cols-3 lg:px-10">
          {proofPoints.map(({ icon: Icon, label }) => (
            <div
              className="flex items-center gap-4 border-stone-200 py-7 md:border-r md:px-6 first:md:pl-0 last:md:border-r-0"
              key={label}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-800">
                <Icon aria-hidden="true" size={19} />
              </span>
              <strong className="text-sm font-semibold text-stone-900">{label}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_0.7fr] lg:px-10 lg:py-16">
        <div className="overflow-hidden rounded-lg bg-stone-900">
          <img
            className="h-full min-h-80 w-full object-cover opacity-90"
            src="https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=1200&q=80"
            alt=""
          />
        </div>
        <div className="self-center">
          <p className="eyebrow">Delivery clarity</p>
          <h2>Every order shows what happens next.</h2>
          <p className="text-stone-600">
            Customers can see the delivery date, current status, payment state, and cancellation window without searching.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to={isAuthenticated ? '/catalog' : '/register'}>
              {isAuthenticated ? 'Browse catalog' : 'Create account'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
