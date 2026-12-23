import type { Post } from "@/types";

export interface PostYear {
  year: string;
  posts: Post[];
}

export interface TagCount {
  tagName: string;
  count: number;
}

// Date로 바꾸면 시간대에 따라 하루가 밀릴 수 있어 적힌 날짜를 그대로 자른다.
export function formatFullDate(date: string): string {
  return date.slice(0, 10).replaceAll("-", ".");
}

export function formatMonthDay(date: string): string {
  return formatFullDate(date).slice(5);
}

export function groupPostsByYear(posts: Post[]): PostYear[] {
  const postsByYear = new Map<string, Post[]>();

  for (const post of posts) {
    const year = post.date.slice(0, 4);
    const postsInYear = postsByYear.get(year);

    if (postsInYear) {
      postsInYear.push(post);
    } else {
      postsByYear.set(year, [post]);
    }
  }

  return Array.from(postsByYear, ([year, posts]) => ({ year, posts }));
}

export function filterPostsByTag(posts: Post[], tag: string | null): Post[] {
  if (!tag) return posts;
  return posts.filter((post) => post.tags.includes(tag));
}

export function countTags(posts: Post[]): TagCount[] {
  const counts = new Map<string, number>();

  for (const tagName of posts.flatMap((post) => post.tags)) {
    counts.set(tagName, (counts.get(tagName) ?? 0) + 1);
  }

  return Array.from(counts, ([tagName, count]) => ({ tagName, count })).sort(
    (a, b) => b.count - a.count
  );
}

export function isRedundantDescription(
  title: string,
  description: string
): boolean {
  const withoutSpaces = (text: string) => text.replace(/\s/g, "");
  return withoutSpaces(title).includes(withoutSpaces(description));
}
