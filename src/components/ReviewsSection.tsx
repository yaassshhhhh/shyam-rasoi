"use client";

import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { DEFAULT_REVIEWS } from "@/data/defaults";

export function ReviewsSection() {
  // Duplicate review list for seamless continuous marquee scrolling
  const marqueeReviews = [...DEFAULT_REVIEWS, ...DEFAULT_REVIEWS];

  return (
    <section id="reviews" className="section reviews-section" aria-label="Guest Reviews">
      <div className="container">
        <motion.div
          className="section-head"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            <div className="eyebrow">Guest Love</div>
            <h2 className="section-title">Loved by Sagarpur Families</h2>
            <p className="section-desc">
              Real five-star words from regulars ordering our Shahi Paneer, Dal Makhani, and crisp tandoori breads.
            </p>
          </div>
          <div className="reviews-rating-pill">
            <span className="hero-stars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((s) => (
                <Star key={s} size={14} fill="#f4b860" stroke="#f4b860" />
              ))}
            </span>
            <strong>4.9 / 5.0 Verified Diners</strong>
          </div>
        </motion.div>
      </div>

      {/* Auto-Scrolling Marquee Row */}
      <div className="reviews-marquee-viewport">
        <div className="reviews-marquee-track">
          {marqueeReviews.map((review, idx) => (
            <article key={`${review.id}-${idx}`} className="review-card">
              <div className="review-card-top">
                <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: review.rating }).map((_, starIdx) => (
                    <Star key={starIdx} size={14} fill="#f4b860" stroke="#f4b860" />
                  ))}
                </div>
                <Quote size={16} className="review-quote-icon" aria-hidden="true" />
              </div>

              <p className="review-text">&ldquo;{review.text}&rdquo;</p>

              <div className="review-author-row">
                <span className="review-avatar" aria-hidden="true">
                  {review.author.charAt(0)}
                </span>
                <div>
                  <strong className="review-author">{review.author}</strong>
                  <span className="review-area">{review.area}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
