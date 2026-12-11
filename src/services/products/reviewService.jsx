import apiClient from "../api/apiClient.js";

export async function getProductReviews(productId) {
  const reviews = await apiClient(`/products/reviews?product_id=${productId}`);

  return reviews.map((review) => ({
    id: review.id,
    reviewer: review.reviewer,
    review: review.review,
    rating: Number(review.rating || 0),
    date: review.formatted_date_created,
    verified: review.verified,
    avatar: review.reviewer_avatar_urls?.["96"] || "",
  }));
}
