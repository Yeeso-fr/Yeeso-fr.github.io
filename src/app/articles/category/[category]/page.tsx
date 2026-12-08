import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/config/seo";
import { CategoryPage } from "@/ui-kit/pages/Articles/CategoryPage";
import { getCategoryBySlug, getUsedCategorySlugs } from "@/usecases/articles";
import { getAllAuthors } from "@/usecases/authors";

const basePath = process.env.PAGES_BASE_PATH ?? "";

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

  return (
    <CategoryPage
      category={found.category}
      articles={found.articles}
      authors={authors}
    />
  );
}

export function generateStaticParams() {
  return getUsedCategorySlugs().map((category) => ({ category }));
}
