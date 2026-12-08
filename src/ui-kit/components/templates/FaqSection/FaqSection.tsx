import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { FAQ_ITEMS } from "./faq-items";
import "./FaqSection.css";

export const FaqSection = () => {
  return (
    <section className="faq-section" id="questions">
      <div className="container">
        <span className="section-eyebrow">Questions/réponses</span>
        <h2 className="faq-section__title">Vos questions, nos réponses</h2>
        <p className="faq-section__lead">
          Nos réponses rapides <strong>aux questions fréquemment posées</strong>{" "}
          au sujet de notre association, son fonctionnement et vos possibilités
          d'engagement.
        </p>

        <div className="faq-list">
          {FAQ_ITEMS.map((item) => (
            <details className="faq-item" key={item.question}>
              <summary className="faq-item__summary">
                <span>{item.question}</span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  aria-hidden
                  className="faq-item__chevron"
                />
              </summary>
              <div className="faq-item__answer">{item.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
