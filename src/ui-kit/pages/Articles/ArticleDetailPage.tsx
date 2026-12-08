import {
  faArrowLeftLong,
  faArrowRightLong,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { withBasePath } from "@/config/site";
import type { Article } from "@/entities/articles/articles";
import type { Author } from "@/entities/authors/authors";
import { ArticleContent } from "@/ui-kit/articles/ArticleContent/ArticleContent";
import { AuthorCardContent } from "@/ui-kit/articles/AuthorCard/AuthorCardContent";
import { AuthorCreditLink } from "@/ui-kit/components/atoms/AuthorCreditLink/AuthorCreditLink";
import { StyledLink } from "@/ui-kit/components/molecules/StyledLink/StyledLink";
import { slugifyCategory } from "@/usecases/articles";
import type { AuthorCredit } from "@/usecases/authors";
import "./ArticleDetailPage.css";

interface ArticleDetailPageProps {
  article: Article;
  author: Author | undefined;
  coAuthor: AuthorCredit | undefined;
  readingTime: number;
  /** Article suggested at the end of the page; see `getSuggestedArticle`. */
  suggestedArticle?: { article: Article; isLatest: boolean };
}

const Byline = ({
  article,
  author,
  coAuthor,
}: Pick<ArticleDetailPageProps, "article" | "author" | "coAuthor">) => (
  <>
    <span className="font-semibold">
      par{" "}
      {author ? (
        <StyledLink href={`/authors/${author.slug}`} prefetch={false}>
          {author.name}
        </StyledLink>
      ) : (
        article.author
      )}
    </span>
    {coAuthor && (
      <>
        <span>&amp;</span>
        <span className="font-semibold">
          <AuthorCreditLink credit={coAuthor} />
        </span>
      </>
    )}
  </>
);

/** People get their card under the article; organizations do not. */
const AuthorFooter = ({ author }: { author?: Author }) =>
  author && !author.isOrganization ? (
    <div className="article-page__footer">
      <AuthorCardContent author={author} headingLevel="h2" />
    </div>
  ) : null;

const Separator = () => (
  <span className="article-page__meta-separator" aria-hidden="true">
    &bull;
  </span>
);

const SuggestedArticleLink = ({
  suggestion,
}: {
  suggestion: { article: Article; isLatest: boolean };
}) => (
  <StyledLink
    href={`/articles/${suggestion.article.slug}`}
    filled
    brandColor="mint"
    prefetch={false}
    ariaLabel={`: ${suggestion.article.title}`}
  >
    {suggestion.isLatest
      ? "Lire le dernier article"
      : "Lire l'article précédent"}
    <FontAwesomeIcon icon={faArrowRightLong} aria-hidden />
  </StyledLink>
);

export const ArticleDetailPage = ({
  article,
  author,
  coAuthor,
  readingTime,
  suggestedArticle,
}: ArticleDetailPageProps) => (
  <main id="maincontent" tabIndex={-1}>
    <article className="article-page">
      <header className="article-page__header">
        <div className="article-page__header-wrapper">
          <h1 className="article-page__title">{article.title}</h1>
          <p className="article-page__meta">
            Publié le{" "}
            {format(parseISO(article.publishedAt), "d MMMM yyyy", {
              locale: fr,
            })}
            <Separator />
            <span>{readingTime} min de lecture</span>
            <Separator />
            <Byline article={article} author={author} coAuthor={coAuthor} />
          </p>
          <div className="article-page__categories">
            {article.categories.map((category) => (
              <StyledLink
                key={category}
                href={`/articles/category/${slugifyCategory(category)}`}
                className="article-card__category"
                bordered
                prefetch={false}
              >
                {category}
              </StyledLink>
            ))}
          </div>

          {article.coverImage && (
            <img
              className="article-page__cover"
              src={withBasePath(article.coverImage.src)}
              alt={article.coverImage.alt}
            />
          )}
        </div>
      </header>
      <ArticleContent content={article.content} />
      <AuthorFooter author={author} />
      <nav
        className="article-page__navigation"
        aria-label="Continuer la lecture"
      >
        <StyledLink href="/articles" bordered prefetch={false}>
          <FontAwesomeIcon icon={faArrowLeftLong} aria-hidden />
          Retour à la liste des articles
        </StyledLink>
        {suggestedArticle && (
          <SuggestedArticleLink suggestion={suggestedArticle} />
        )}
      </nav>
    </article>
  </main>
);
