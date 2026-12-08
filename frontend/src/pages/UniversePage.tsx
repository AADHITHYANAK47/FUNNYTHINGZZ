import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { fetchProjects } from '../api/client';
import { FALLBACK_PROJECTS } from '../data/fallbackData';
import type { Project } from '../types';

export function UniversePage() {
  const [projects, setProjects] = useState<Project[]>(FALLBACK_PROJECTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    void fetchProjects().then((res) => setProjects(res.data));
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects],
  );

  const filtered =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-fuchsia-300">
          <Sparkles className="h-3.5 w-3.5 text-crown" />
          AI Universe
        </div>
        <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
          Original Fictional Worlds
        </h1>
        <p className="max-w-2xl text-sm text-slate-300 sm:text-base">
          Six distinct Tamil AI storytelling series — using clean abstract cinematic placeholders
          until canonical character artwork and official Reel links are added.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter series by genre">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedCategory === cat
                ? 'bg-violet-600 text-white shadow-neon'
                : 'border border-purple-500/30 bg-obsidian-elevated text-slate-300 hover:border-purple-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project) => (
          <article
            key={project.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-purple-500/25 bg-obsidian-elevated"
          >
            <div className="aspect-video overflow-hidden bg-black">
              <img
                src={project.thumbnailUrl}
                alt={project.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-violet-500/15 px-3 py-0.5 text-xs font-semibold text-violet-300">
                    {project.category}
                  </span>
                  {project.featured && (
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-crown">
                      Featured
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-xl font-bold text-white">{project.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {project.description}
                </p>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                {project.instagramUrl ? (
                  <a
                    href={project.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-fuchsia-300 hover:text-white"
                  >
                    Watch Series on Instagram
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">
                    Official Reel link pending upload in Admin
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
