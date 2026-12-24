import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ParticleGlobe from "./ParticleGlobe";
import styles from "./ParticleGlobe.module.css";

export default function GlobalLearning() {
  return (
    <section
      className={styles.section}
      aria-labelledby="global-learning-title"
      id="global-learning"
    >
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 id="global-learning-title">
            Start in Kenya. Understand the wider market.
          </h2>
          <p>
            A global product adds more than another market. Keep the currency,
            access rules, and provider checks in view.
          </p>
          <dl className={styles.facts}>
            <div>
              <dt>Currency</dt>
              <dd>Read the product currency alongside your own KES goal.</dd>
            </div>
            <div>
              <dt>Access</dt>
              <dd>
                Find the withdrawal terms before comparing a headline return.
              </dd>
            </div>
            <div>
              <dt>Evidence</dt>
              <dd>
                Check who holds the assets and which sources support the product
                information.
              </dd>
            </div>
          </dl>
          <Link
            className={styles.link}
            href="/learn/tracks/global-stocks-and-etfs"
          >
            Explore global investing <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
        <ParticleGlobe />
      </div>
    </section>
  );
}
