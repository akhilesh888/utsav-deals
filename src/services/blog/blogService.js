
const BLOG_API_URL = "/wp-api";

export const getBlogPosts = async (page = 1, perPage = 10) => {
  const response = await fetch(
    `${BLOG_API_URL}/posts?status=publish&page=${page}&per_page=${perPage}&_embed`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch blog posts");
  }

  return {
    posts: await response.json(),
    totalPages: Number(response.headers.get("X-WP-TotalPages") || 1),
    totalPosts: Number(response.headers.get("X-WP-Total") || 0),
  };
};

export const getBlogPostBySlug = async (slug) => {
  const response = await fetch(
    `${BLOG_API_URL}/posts?slug=${encodeURIComponent(slug)}&_embed`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch blog article");
  }

  const posts = await response.json();

  return posts.length > 0 ? posts[0] : null;
};
