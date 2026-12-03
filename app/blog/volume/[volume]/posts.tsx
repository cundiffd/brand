"use client";

import { useMemo, useState } from "react";
import { Suspense } from "react";
import useSWR from "swr";
import { Post } from "../../get-posts";
import { Link } from "@dakarai/components/link";

import Image from "next/image";

type SortSetting = ["date", "desc" | "asc"];

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function Posts({ volume, posts: initialPosts }) {
  const [sort, setSort] = useState<SortSetting>(["date", "desc"]);
  const { data } = useSWR(`/api/posts?volume=${volume}`, fetcher, {
    fallbackData: initialPosts,
    refreshInterval: 5000,
  });

  function sortDate() {
    setSort(([, dir]) => ["date", dir === "desc" ? "asc" : "desc"]);
  }

  const posts = Array.isArray(data) ? data : initialPosts;

  return (
    <Suspense fallback={null}>
      <main className="max-w-5xl min-h-screen font-mono m-auto mb-10 text-sm px-4">
        <header className="mb-6 flex items-center justify-between text-xs text-gray-500 dark:text-gray-600">
          <div className="flex items-center gap-4">
            <Link
              href="/blog"
              aria-label="Back to blog"
              className="transition-colors hover:text-gray-700 dark:hover:text-gray-400"
            >
              ← blog
            </Link>
            <span className="text-gray-400 dark:text-gray-700">/</span>
            <span>volume {volume}</span>
          </div>
          <button
            onClick={sortDate}
            className="h-9 text-left transition-colors hover:text-gray-700 dark:hover:text-gray-400"
          >
            date
            <span className="ml-1 inline-block w-3">
              {sort[1] === "asc" ? "↑" : "↓"}
            </span>
          </button>
        </header>

        <Grid posts={posts} sort={sort} />
      </main>
    </Suspense>
  );
}

function Grid({ posts, sort }: { posts: Post[]; sort: SortSetting }) {
  const sortedPosts = useMemo(() => {
    const arr = Array.isArray(posts) ? posts : [];
    const [sortKey, sortDirection] = sort;

    return [...arr].sort((a, b) => {
      const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
      return sortKey === "date" && sortDirection === "asc" ? diff : -diff;
    });
  }, [posts, sort]);

  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
      {sortedPosts.map((post: Post) => (
        <Link key={post.id} href={`/blog/post/${post.id}`} target="_blank">
          <div className="flex flex-col gap-4">
            <div className="relative w-full aspect-square overflow-hidden rounded-xl">
              <Image
                src={post.thumbnail || "/thumbnail.jpg"}
                alt={post.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xl font-bold dark:text-gray-100">
                {post.title}
              </span>
              <time
                dateTime={new Date(post.date).toISOString()}
                className="text-xs text-gray-500 dark:text-gray-600"
              >
                {formatDate(post.date)}
              </time>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
