import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/config/seo";
import { basePath } from "@/config/site";
import { YOUTUBE_INTERVIEWS_PLAYLIST_ID } from "@/config/social-links";
import { CategoryPage } from "@/ui-kit/pages/Articles/CategoryPage";
import { getCategoryBySlug, getUsedCategorySlugs } from "@/usecases/articles";
import { getAllAuthors } from "@/usecases/authors";
import { getPlaylistVideos } from "@/usecases/events";

/** The "Interviews IT Women" videos go with the role model articles. */
const ROLE_MODELS_CATEGORY_SLUG = "nos-roles-modeles";

type PageProps = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const found = getCategoryBySlug(categorySlug);
  if (!found) return {};

  return buildPageMetadata({
    title: `Articles : ${found.category}`,
    description: `Retrouvez tous les articles Yeeso publiés dans la catégorie ${found.category}.`,
    path: `/articles/category/${categorySlug}`,
    basePath,
  });
}

export default async function Page({ params }: PageProps) {
  const { category: categorySlug } = await params;
  const found = getCategoryBySlug(categorySlug);

  if (!found) {
    notFound();
  }

  const authors = getAllAuthors();
  const interviews =
    categorySlug === ROLE_MODELS_CATEGORY_SLUG
      ? await getPlaylistVideos(YOUTUBE_INTERVIEWS_PLAYLIST_ID, 6)
      : [];

  return (
    <CategoryPage
      category={found.category}
      articles={found.articles}
      authors={authors}
      interviews={interviews}
    />
  );
}

export function generateStaticParams() {
  return getUsedCategorySlugs().map((category) => ({ category }));
}
