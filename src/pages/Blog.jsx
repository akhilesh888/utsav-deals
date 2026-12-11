import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBlogPosts } from "../services/blog/blogService.js";
import "./Blog.css";

function Blog() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadPosts() {
      setLoading(true);
      setError("");

      try {
        const result = await getBlogPosts(page, 10);

        if (isActive) {
          setPosts(result.posts);
          setTotalPages(result.totalPages);
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || "Unable to load blog articles.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadPosts();

    return () => {
      isActive = false;
    };
  }, [page]);

  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="blog-page">
      <section className="blog-container">
        <header className="blog-heading">
          <span>UTSAVDEALS BLOG</span>
          <h1>Ideas for Better Everyday Living</h1>
          <p>
            Discover grocery guides, cooking tips, recipes and practical ideas
            for your home.
          </p>
        </header>

        {loading && (
          <div className="blog-loading" role="status">
            Loading articles...
          </div>
        )}

        {!loading && error && (
          <div className="blog-message blog-error" role="alert">
            <h3>Unable to load articles</h3>
            <p>{error}</p>
            <button onClick={() => setPage((current) => current)}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="blog-message">
            <h3>Articles coming soon!</h3>
            <p>We're preparing useful articles for you. Please visit again.</p>
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <>
            <div className="blog-grid">
              {posts.map((post) => {
                const image =
                  post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;

                const imageAlt =
                  post._embedded?.["wp:featuredmedia"]?.[0]?.alt_text ||
                  post.title.rendered;

                return (
                  <article className="blog-card" key={post.id}>
                    <Link to={`/blog/${post.slug}`} className="blog-card-image">
                      {image ? (
                        <img src={image} alt={imageAlt} loading="lazy" />
                      ) : (
                        <div className="blog-image-placeholder">UtsavDeals</div>
                      )}
                    </Link>

                    <div className="blog-card-content">
                      <time dateTime={post.date}>{formatDate(post.date)}</time>

                      <h2>
                        <Link to={`/blog/${post.slug}`}>
                          <span
                            dangerouslySetInnerHTML={{
                              __html: post.title.rendered,
                            }}
                          />
                        </Link>
                      </h2>

                      <div
                        className="blog-excerpt"
                        dangerouslySetInnerHTML={{
                          __html: post.excerpt.rendered,
                        }}
                      />

                      <Link
                        to={`/blog/${post.slug}`}
                        className="blog-read-more"
                      >
                        Read More <span>→</span>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <nav className="blog-pagination" aria-label="Blog pagination">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </button>

                <span>
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default Blog;
