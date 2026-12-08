import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { withBasePath } from "@/config/site";
import type { Category } from "@/entities/articles/articles";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import { slugifyCategory } from "@/usecases/slugifyCategory";
import "./ArticleCard.css";

type ArticleCardProps = {
  title: string;
  publishedAt: string;
  url: string;
  author?: string;
  authorUrl?: string;
  description?: string;
  categories?: Category[];
  coverImage?: { src: string; alt: string };
  showAuthor?: boolean;
  headingLevel?: 2 | 3;
};

const ArticleAuthor = ({
  author,
  authorUrl,
}: {
  author?: string;
  authorUrl?: string;
}) =>
  author ? (
    <div className="article-card__author-container">
      {authorUrl ? (
        <StyledLink
          href={authorUrl}
          className="article-card__author"
          prefetch={false}
        >
          Par {author}
          <span className="sr-only">, accéder à tous ses articles</span>
        </StyledLink>
      ) : (
        <small className="article-card__author">Par {author}</small>
      )}
    </div>
  ) : null;

const ArticleCategories = ({ categories = [] }: { categories?: Category[] }) =>
  categories.length > 0 ? (
    <div className="article-card__footer">
      <ul className="article-card__categories">
        {categories.map((category) => (
          <li key={category}>
            <StyledLink
              href={`/articles/category/${slugifyCategory(category)}`}
              bordered
              className="article-card__category"
              ariaLabel={`Voir tous les articles de la catégorie ${category}`}
              prefetch={false}
            >
              {category}
            </StyledLink>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

const ArticleCover = ({ image }: { image?: { src: string; alt: string } }) =>
  image ? (
    <img
      className="article-card__cover"
      src={withBasePath(image.src)}
      alt={image.alt}
      width={1200}
      height={1200}
      loading="lazy"
    />
  ) : null;

const ArticleTitle = ({
  title,
  url,
  level = 2,
}: {
  title: string;
  url: string;
  level?: 2 | 3;
}) => {
  const Heading = `h${level}` as const;
  return (
    <StyledLink
      className="article-card__header"
      href={url}
      ariaLabel={`Lire l'article : ${title}`}
    >
      <Heading className="article-card__title">{title}</Heading>
    </StyledLink>
  );
};

export function ArticleCard({
  title,
  publishedAt,
  url,
  author,
  authorUrl,
  description,
  categories,
  coverImage,
  showAuthor = true,
  headingLevel,
}: ArticleCardProps) {
  return (
    <article className="article-card framed-four-corners">
      <ArticleCover image={coverImage} />

      <ArticleTitle title={title} url={url} level={headingLevel} />

      {showAuthor && <ArticleAuthor author={author} authorUrl={authorUrl} />}

      <div className="article-card__metadata">
        <time dateTime={publishedAt}>
          Publié le{" "}
          {format(parseISO(publishedAt), "d MMMM yyyy", { locale: fr })}
        </time>
      </div>

      {description && (
        <p className="article-card__first-paragraph">{description}</p>
      )}

      <ArticleCategories categories={categories} />
    </article>
  );
}
