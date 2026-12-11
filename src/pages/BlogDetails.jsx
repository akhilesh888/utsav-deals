import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getBlogPostBySlug } from "../services/blog/blogService";
import "./BlogDetails.css";

const BlogDetails = () => {
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getBlogPostBySlug(slug);

        if (!data) {
          setError("Article not found.");
          return;
        }

        setPost(data);
      } catch (err) {
        setError("Unable to load this article. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  if (loading) {
    return <div className="blog-details-message">Loading article...</div>;
  }

  if (error) {
    return <div className="blog-details-message">{error}</div>;
  }

  const featuredImage = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;

  return (
    <article className="blog-details-page">
      <h1
        dangerouslySetInnerHTML={{
          __html: post.title.rendered,
        }}
      />

      <p className="blog-details-date">
        {new Date(post.date).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </p>

      {featuredImage && (
        <img
          className="blog-details-image"
          src={featuredImage}
          alt={post._embedded?.["wp:featuredmedia"]?.[0]?.alt_text || ""}
        />
      )}

      <div
        className="blog-details-content"
        dangerouslySetInnerHTML={{
          __html: post.content.rendered,
        }}
      />
    </article>
  );
};

export default BlogDetails;
