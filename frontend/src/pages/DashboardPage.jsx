import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowRight, Star, MapPin, TrendingUp, UserRound } from 'lucide-react';
const overview = [
  { label: 'Your annual salary', detail: 'From your profile' },
  { label: 'Median household income', detail: 'For your current city' },
  { label: 'Median monthly rent', detail: 'For your current city' },
];

function DashboardPage({ username }) {
  const [city, setCity] = useState(null);

  useEffect(() => {
    async function loadCity() {
      const response = await fetch('http://127.0.0.1:8000/api/accounts/profile/', {
        headers: { Authorization: `Token ${localStorage.getItem('authToken')}` },
      });
      if (response.ok) {
        const profile = await response.json();
        setCity(profile.city);
      }
    }
    loadCity();
  }, []);

  return (
    <main className="min-h-screen bg-bg px-5 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-secondary">Your dashboard</p>
            <h1>{username ? `Welcome, ${username}` : 'Your cost of living overview'}</h1>
            <p className="mt-3">Your budget and the places you want to compare.</p>
          </div>
          <Link to="/profile" className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-medium text-text-primary transition hover:border-secondary hover:text-secondary">
            <UserRound size={18} aria-hidden="true" /> Edit profile
          </Link>
        </header>

        <section aria-labelledby="current-city-heading" className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-primary/5 px-6 py-6 sm:px-8">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary"><MapPin size={17} aria-hidden="true" /> YOUR CURRENT CITY</div>
              <h2 id="current-city-heading">{city ? `${city.name}, ${city.state} overview` : 'Loading city...'}</h2>
              <p className="mt-2 text-sm">Local figures will appear here.</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-text-secondary">Profile location</span>
          </div>
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_290px]">
            <div>
              <h3 className="mb-1 text-xl">Housing &amp; income</h3>
              <p className="mb-5 text-sm">A quick look at your income alongside local costs.</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {overview.map(({ label, detail }) => (
                  <div key={label} className="rounded-xl border bg-bg p-4">
                    <p className="text-sm">{label}</p>
                    <p className="my-3 text-2xl font-bold text-text-primary">—</p>
                    <p className="text-xs">{detail}</p>
                  </div>
                ))}
              </div>
            </div>
            <aside className="rounded-xl border border-secondary/25 bg-secondary/5 p-5">
              <TrendingUp className="mb-4 text-secondary" size={24} aria-hidden="true" />
              <h3 className="text-xl">How do you compare?</h3>
              <p className="mt-2 text-sm">See your salary and spending next to local income and housing figures.</p>
              <div className="mt-5 space-y-3 border-t pt-4 text-sm">
                <div className="flex justify-between gap-3"><span className="text-text-secondary">Income comparison</span><span className="font-medium text-text-primary">Coming soon</span></div>
                <div className="flex justify-between gap-3"><span className="text-text-secondary">Housing comparison</span><span className="font-medium text-text-primary">Coming soon</span></div>
              </div>
            </aside>
          </div>
        </section>

        <section aria-labelledby="favorites-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="favorites-heading">Favorite cities</h2>
              <p className="mt-2 text-sm">Saved cities will appear here as cards you can browse.</p>
            </div>
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-secondary">Explore cities <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="rounded-2xl border border-dashed bg-white px-6 py-12 text-center sm:py-16">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary"><Star size={25} aria-hidden="true" /></span>
            <h3 className="text-xl">No favorite cities yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm">When you save a city from a search, its card will show up here.</p>
            <Link to="/" className="btn mt-6 inline-flex items-center gap-2">Search for a city <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default DashboardPage;
