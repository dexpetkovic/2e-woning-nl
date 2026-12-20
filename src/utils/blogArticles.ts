export interface BlogArticle {
  path: string;
  // Key under `blog.articles` in common.json that holds the card title and description.
  translationKey: string;
  readingMinutes: number;
}

// Newest first. Reading time is the Dutch word count divided by 220 words per minute.
export const BLOG_ARTICLES: BlogArticle[] = [
  { path: '/emigreren-koopwoning', translationKey: 'emigration', readingMinutes: 8 },
  { path: '/box3-uitleg', translationKey: 'explained', readingMinutes: 8 },
  { path: '/box3-tips', translationKey: 'tips', readingMinutes: 7 },
  { path: '/rechtbank', translationKey: 'courts', readingMinutes: 6 },
];

export const BLOG_INDEX_PATH = '/blog';

export const isBlogPath = (pathname: string) =>
  pathname === BLOG_INDEX_PATH || BLOG_ARTICLES.some((article) => article.path === pathname);
