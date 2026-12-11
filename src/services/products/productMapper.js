
function decodeHtmlEntities(value) {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = value || "";
  return textarea.value;
}

function mapWooProduct(product) {
  const minorUnit = Number(
    product.prices?.currency_minor_unit ?? 2
  );

  const divisor = Math.pow(10, minorUnit);

  const price =
    Number(product.prices?.price || 0) / divisor;

  const regularPrice =
    Number(product.prices?.regular_price || 0) / divisor;

  const discount =
    product.on_sale && regularPrice > price && regularPrice > 0
      ? Math.round(
          ((regularPrice - price) / regularPrice) * 100
        )
      : 0;
      
  const variations = (product.variations || []).map((variation) => {
  const variationMinorUnit = Number(
    variation.prices?.currency_minor_unit ?? 2
  );

  const variationDivisor = Math.pow(10, variationMinorUnit);

  return {
    id: variation.id,
    attributes: variation.attributes || variation.variation || [],
    weight: variation.variation?.replace("Weight: ", "") || "",
    price:
      Number(variation.prices?.price || 0) / variationDivisor,
    regularPrice:
      Number(variation.prices?.regular_price || 0) /
      variationDivisor,
    inStock: Boolean(
      variation.is_in_stock && variation.is_purchasable
    ),
    stockQuantity: variation.add_to_cart?.maximum ?? null,
    
  };
});
  return {
    id: product.id,
      type: product.type,
      isFeatured: Boolean(product.is_featured),
    categoryIds: (product.categories || []).map(
  (category) => category.id
),
    name: decodeHtmlEntities(product.name),
    price,
    regularPrice,
    discount,
     variations,
averageRating: Number(product.average_rating || 0),
reviewCount: Number(product.review_count || 0),
    description: decodeHtmlEntities(
      product.description || ""
    ),

    shortDescription: decodeHtmlEntities(
      product.short_description || ""
    ),

   image:
  product.images?.[0]?.thumbnail ||
  product.images?.[0]?.src ||
  "",

images: (product.images || []).map(
  (image) => image.src
),

    sku: product.sku || "",

        inStock: Boolean(
      product.is_in_stock &&
      product.is_purchasable &&
      price > 0
    ),
  };
}

export default mapWooProduct;
