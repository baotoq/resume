"use client";

import { BookMarked, Star, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa6";

interface Stats {
  public_repos: number;
  stars: number;
  followers: number;
}

export function GitHubStats({ github }: { github: string }) {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github", { signal: controller.signal })
      .then((response) => (response.status === 200 ? response.json() : null))
      .then(setStats)
      .catch(() => {
        // The profile link remains available if GitHub is offline.
      });
    return () => controller.abort();
  }, []);

  return (
    <a
      href={github}
      className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-4 py-4 hover:border-primary sm:flex-row sm:justify-between"
      data-github-stats
    >
      <span className="flex items-center gap-2 font-semibold">
        <FaGithub aria-hidden="true" />
        GitHub · @{new URL(github).pathname.slice(1)}
      </span>
      {stats && (
        <dl className="flex gap-5 text-sm tabular-nums sm:gap-8">
          {[
            {
              label: "Public repos",
              value: stats.public_repos,
              Icon: BookMarked,
            },
            { label: "Stars", value: stats.stars, Icon: Star },
            { label: "Followers", value: stats.followers, Icon: Users },
          ].map(({ label, value, Icon }) => (
            <div
              className="flex flex-col-reverse items-center gap-1 sm:flex-row-reverse"
              key={label}
            >
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="flex items-center gap-1 font-bold">
                <Icon size={15} className="text-primary" aria-hidden="true" />
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </a>
  );
}
