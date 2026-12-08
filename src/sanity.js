import { createClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";

export const SANITY_PROJECT_ID = "kufu6mut";
export const SANITY_DATASET = "production";

export const sanityClient = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: "2025-01-01",
  useCdn: true,
});

const builder = createImageUrlBuilder(sanityClient);

export function urlFor(source) {
  return builder.image(source);
}

export async function fetchPaintings() {
  const query = `*[_type == "painting" && defined(image.asset)] | order(coalesce(order, 999999) asc, _createdAt desc) {
    _id,
    title,
    technique,
    dimensions,
    price,
    sold,
    order,
    showOnHome,
    image
  }`;
  return sanityClient.fetch(query);
}
