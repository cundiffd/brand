import { getPosts } from "./get-posts";
import { Link } from "@dakarai/components";

export default async function Home() {
  const posts = await getPosts();

  // Group posts by volume and calculate year range
  const volumesMap = posts.reduce(
    (acc, post) => {
      const year = new Date(post.date).getFullYear().toString();

      if (!acc[post.volume]) {
        acc[post.volume] = { minYear: year, maxYear: year };
      } else {
        if (year < acc[post.volume].minYear) acc[post.volume].minYear = year;
        if (year > acc[post.volume].maxYear) acc[post.volume].maxYear = year;
      }
      return acc;
    },
    {} as Record<number, { minYear: string; maxYear: string }>,
  );

  // Convert to array and sort by volume number
  const volumes = Object.entries(volumesMap)
    .map(([volume, years]) => {
      const num = parseInt(volume, 10);
      return {
        volume: num,
        padded: String(num).padStart(2, "0"),
        ...years,
      };
    })
    .sort((a, b) => a.volume - b.volume);

  return (
    <main className="max-w-5xl min-h-screen font-mono m-auto mb-10 text-sm px-4">
      <header className="mb-6 flex items-center justify-between text-xs text-gray-500 dark:text-gray-600">
        <span>volumes</span>
      </header>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
        {volumes.map((vol) => (
          <Link key={vol.volume} href={`/blog/volume/${vol.volume}`}>
            <div className="flex flex-col gap-4">
              <div className="relative w-full aspect-square overflow-hidden rounded-xl flex items-center justify-center bg-background-subtle">
                <span className="text-5xl font-extrabold tabular-nums">
                  {vol.padded}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xl font-bold dark:text-gray-100">
                  Volume {vol.volume}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-600">
                  {vol.minYear === vol.maxYear
                    ? vol.minYear
                    : `${vol.minYear} – ${vol.maxYear}`}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
