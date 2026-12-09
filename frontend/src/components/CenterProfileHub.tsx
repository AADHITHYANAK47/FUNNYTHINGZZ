import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Eye, Heart, Instagram, MessageCircle, Share2, Users } from 'lucide-react';
import type { CompleteAccountOverview } from '../types';

interface Props {
  overview: CompleteAccountOverview;
}

function fmtNum(val: number | null | undefined): string {
  return typeof val === 'number' ? val.toLocaleString('en-IN') : 'Not Available';
}

export function CenterProfileHub({ overview }: Props) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const profile = overview.profile;
  const hasRealAvatar = Boolean(overview.apiAuthorized && profile?.resolvedProfilePictureUrl);

  const username = profile?.username ? `@${profile.username}` : '@funny_thingzzz_07';
  const displayName = profile?.name || 'Funnythingzzz07';
  const biography =
    profile?.biography ||
    'Tamil AI Videos + Entertainment — AI Stories. Big Imagination. Unlimited Entertainment.';

  const followers = overview.currentFollowers ?? profile?.followersCount ?? null;
  const following = profile?.followsCount ?? null;
  const totalMedia =
    profile?.mediaCount ??
    (overview.totalReelsCount + overview.totalVideosCount + overview.totalPostsCount || null);

  const ringTotalViews = overview.totalAccountViews.value ?? overview.totalReelViews.value;
  const ringInteractions = overview.totalInteractions.value;
  const ringGrowth = overview.newFollowers;

  const centerAvatarSrc = hasRealAvatar
    ? profile!.resolvedProfilePictureUrl!
    : '/assets/funnythingzzz07-official-emblem.jpg';

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 14).toFixed(2)),
      ry: Number((nx * 14).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <section
      onPointerMove={handleMove}
      onPointerLeave={resetTilt}
      className="glass-panel relative overflow-hidden rounded-3xl p-5 sm:p-8 lg:p-10"
    >
      {/* Editorial Top Bar (Video-Inspired) */}
      <div className="relative z-10 mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-rose-200 pb-3 text-[11px] uppercase tracking-[0.2em] text-slate-500">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-rose-600">N° 01</span>
          <span>// CREATOR UNIVERSE HUB</span>
        </div>
        <div className="flex items-center gap-2 text-emerald-700">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
          <span>{overview.apiAuthorized ? 'Verified Snapshot • IST' : 'Official Emblem'}</span>
        </div>
      </div>

      {/* Center Volumetric Glow Matching Official Crest on White */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-rose-200/45 via-amber-100/40 to-pink-200/35 blur-3xl sm:h-[28rem] sm:w-[28rem]"
      />

      {/* Desktop Animated Connecting Laser Lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 460"
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
      >
        <defs>
          <linearGradient id="hub-line-rose" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#a3e635" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <g stroke="url(#hub-line-rose)" strokeWidth="1.6" strokeDasharray="6 6" fill="none">
          <path d="M500 245 C380 245, 290 130, 175 115" />
          <path d="M500 245 C380 245, 290 360, 175 370" />
          <path d="M500 245 C620 245, 710 130, 825 115" />
          <path d="M500 245 C620 245, 710 360, 825 370" />
          <animate
            attributeName="stroke-dashoffset"
            from="24"
            to="0"
            dur="2.2s"
            repeatCount="indefinite"
          />
        </g>
      </svg>

      <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Exact Center First on Mobile, Middle Column on Desktop */}
        <div className="order-1 flex flex-col items-center text-center lg:order-2 lg:col-span-4">
          <div className="perspective-stage relative flex h-60 w-60 items-center justify-center sm:h-72 sm:w-72">
            {/* Dual Counter-Rotating Concentric Telemetry Rings */}
            <svg
              viewBox="0 0 280 280"
              className="animate-orbit-slow pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="ring-grad-crest" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="45%" stopColor="#a3e635" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
              <circle
                cx="140"
                cy="140"
                r="132"
                fill="none"
                stroke="rgba(244,63,94,0.22)"
                strokeWidth="4"
              />
              <circle
                cx="140"
                cy="140"
                r="132"
                fill="none"
                stroke="url(#ring-grad-crest)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="240 580"
              />
            </svg>

            <svg
              viewBox="0 0 280 280"
              className="animate-orbit-reverse pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <circle
                cx="140"
                cy="140"
                r="120"
                fill="none"
                stroke="#f43f5e"
                strokeOpacity="0.45"
                strokeWidth="2.2"
                strokeDasharray="16 14 75 18"
              />
            </svg>

            {/* Interactive 3D Gyroscopic Official Crest Medallion */}
            <div
              className="animate-medallion-float relative h-44 w-44 overflow-hidden rounded-full border-2 border-lime-400/70 bg-black shadow-[0_0_52px_rgba(244,63,94,0.48),0_0_24px_rgba(163,230,53,0.25)] transition-transform duration-200 sm:h-52 sm:w-52"
              style={
                tilt.rx !== 0 || tilt.ry !== 0
                  ? {
                      transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.03)`,
                    }
                  : undefined
              }
            >
              <img
                src={centerAvatarSrc}
                alt={`${displayName} (${username}) Official Emblem`}
                className="h-full w-full object-cover"
              />
              {/* Kinetic Glass Specular Sheen */}
              <div
                aria-hidden="true"
                className="animate-sheen-sweep pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
            </div>

            <div className="absolute -top-2.5 rounded-full border border-rose-300 bg-white/95 px-3 py-0.5 text-[11px] font-semibold text-rose-700 shadow-md backdrop-blur-md">
              Views: {fmtNum(ringTotalViews)}
            </div>
            <div className="absolute -bottom-2.5 max-w-[92%] truncate rounded-full border border-emerald-300 bg-white/95 px-3 py-0.5 text-[10px] font-semibold text-emerald-800 shadow-md backdrop-blur-md sm:text-[11px]">
              Interactions: {fmtNum(ringInteractions)}
              {typeof ringGrowth === 'number'
                ? ` • Delta: ${ringGrowth >= 0 ? '+' : ''}${ringGrowth.toLocaleString('en-IN')}`
                : ''}
            </div>
          </div>

          <h1 className="mt-5 font-display text-xl font-bold text-slate-900 sm:text-3xl">
            {displayName}
          </h1>
          <p className="text-xs font-semibold tracking-wide text-rose-600 sm:text-sm">{username}</p>
          <p className="mt-1.5 max-w-xs whitespace-pre-line text-xs leading-relaxed text-slate-600">
            {biography}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {profile?.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-3 py-1 text-[11px] font-semibold text-rose-700 transition hover:border-rose-400 hover:bg-rose-100"
              >
                YouTube Channel
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {!overview.apiAuthorized && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <Instagram className="h-3 w-3" />
                Connect Snapshot
              </Link>
            )}
          </div>

          {/* Follower / Following / Total Media Around Profile (Mobile + Desktop) */}
          <div className="mt-4 grid w-full max-w-sm grid-cols-3 gap-2">
            <div className="rounded-xl border border-rose-200 bg-white/90 p-2.5 shadow-sm transition hover:border-rose-400">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">Followers</div>
              <div className="mt-0.5 font-display text-sm font-bold text-slate-900 sm:text-base">
                {fmtNum(followers)}
              </div>
            </div>
            <div className="rounded-xl border border-rose-200 bg-white/90 p-2.5 shadow-sm transition hover:border-rose-400">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">Following</div>
              <div className="mt-0.5 font-display text-sm font-bold text-slate-900 sm:text-base">
                {fmtNum(following)}
              </div>
            </div>
            <div className="rounded-xl border border-rose-200 bg-white/90 p-2.5 shadow-sm transition hover:border-rose-400">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">Total Media</div>
              <div className="mt-0.5 font-display text-sm font-bold text-slate-900 sm:text-base">
                {fmtNum(totalMedia)}
              </div>
            </div>
          </div>
        </div>

        {/* Left Orbital Wing (2-col on mobile/tablet, 1-col wing on desktop) */}
        <div className="order-2 grid grid-cols-2 gap-3 sm:gap-4 lg:order-1 lg:col-span-4 lg:grid-cols-1">
          <Link
            to="/analytics/reels"
            className="group rounded-2xl border border-rose-200 bg-white/90 p-3.5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-neon sm:p-4"
          >
            <div className="flex items-center justify-between text-[11px] text-rose-700 sm:text-xs">
              <span className="font-semibold uppercase tracking-wider">Reel Views</span>
              <Eye className="h-4 w-4" />
            </div>
            <div className="mt-1.5 font-display text-lg font-bold text-slate-900 sm:text-2xl">
              {fmtNum(overview.totalReelViews.value)}
            </div>
            <div className="mt-1 truncate text-[10px] text-slate-500 sm:text-[11px]">
              Account: {fmtNum(overview.totalAccountViews.value)} →
            </div>
          </Link>

          <Link
            to="/analytics/top"
            className="group rounded-2xl border border-emerald-200 bg-white/90 p-3.5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md sm:p-4"
          >
            <div className="flex items-center justify-between text-[11px] text-rose-700 sm:text-xs">
              <span className="font-semibold uppercase tracking-wider">Total Likes</span>
              <Heart className="h-4 w-4" />
            </div>
            <div className="mt-1.5 font-display text-lg font-bold text-slate-900 sm:text-2xl">
              {fmtNum(overview.totalLikes.value)}
            </div>
            <div className="mt-1 truncate text-[10px] text-slate-500 sm:text-[11px]">
              Interactions: {fmtNum(ringInteractions)} →
            </div>
          </Link>
        </div>

        {/* Right Orbital Wing (2-col on mobile/tablet, 1-col wing on desktop) */}
        <div className="order-3 grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-4 lg:grid-cols-1">
          <Link
            to="/analytics/top"
            className="group rounded-2xl border border-sky-200 bg-white/90 p-3.5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-md sm:p-4"
          >
            <div className="flex items-center justify-between text-[11px] text-sky-700 sm:text-xs">
              <span className="font-semibold uppercase tracking-wider">Shares &amp; Comments</span>
              <Share2 className="h-4 w-4" />
            </div>
            <div className="mt-1.5 font-display text-lg font-bold text-slate-900 sm:text-xl">
              {fmtNum(overview.totalShares.value)} shares
            </div>
            <div className="mt-1 inline-flex items-center gap-1 truncate text-[10px] text-slate-500 sm:text-[11px]">
              <MessageCircle className="h-3 w-3 shrink-0 text-sky-700" />
              Comments: {fmtNum(overview.totalComments.value)} →
            </div>
          </Link>

          <Link
            to="/analytics"
            className="group rounded-2xl border border-rose-200 bg-white/90 p-3.5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-neon sm:p-4"
          >
            <div className="flex items-center justify-between text-[11px] text-rose-700 sm:text-xs">
              <span className="font-semibold uppercase tracking-wider">Followers &amp; Reach</span>
              <Users className="h-4 w-4" />
            </div>
            <div className="mt-1.5 font-display text-lg font-bold text-slate-900 sm:text-2xl">
              {fmtNum(followers)}
            </div>
            <div className="mt-1 truncate text-[10px] text-slate-500 sm:text-[11px]">
              Reached: {fmtNum(overview.accountsReached.value)} →
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
