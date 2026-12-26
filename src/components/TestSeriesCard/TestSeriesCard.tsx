"use client";

// TestSeriesCard — one test series in a listing.
//
// Shows the title, a short description, how many tests it holds, its rating and
// a badge reading the price, "Free" or "Purchased". The whole card is a link to
// the series page (the title link is stretched over the card in the
// stylesheet); a locked series also carries a "Buy now" button, which sits above
// that link so it stays separately clickable.

import Link from "next/link";

import Button from "../Button/Button";
import RatingBadge from "../RatingBadge/RatingBadge";
import { formatPrice } from "../../utils/price";
import { FREE_PRICE_LABEL } from "../../utils/price.constant";
import styles from "./TestSeriesCard.module.scss";
import {
  BUY_NOW_LABEL,
  PURCHASED_BADGE_LABEL,
  SERIES_DETAIL_ROUTE,
  TEST_NOUN,
} from "./TestSeriesCard.constant";
import type { TestSeriesCardProps } from "./TestSeriesCard.types";

function TestSeriesCard({
  series,
  onBuy,
  isBusy = false,
  className,
}: TestSeriesCardProps) {
  const isLocked = series.access === "locked";

  let badge = FREE_PRICE_LABEL;
  if (isLocked) {
    badge = formatPrice(series.priceAmount, {
      currency: series.currency,
      freeAsLabel: false,
    });
  } else if (series.access === "owned") {
    badge = PURCHASED_BADGE_LABEL;
  }

  return (
    <article className={[styles.card, className].filter(Boolean).join(" ")}>
      <div className={styles.top}>
        <span
          className={[styles.badge, styles[series.access]]
            .filter(Boolean)
            .join(" ")}
        >
          {badge}
        </span>
        <RatingBadge
          averageRating={series.averageRating}
          reviewCount={series.reviewCount}
        />
      </div>

      <div className={styles.content}>
        <h3 className={styles.title}>
          <Link
            href={`${SERIES_DETAIL_ROUTE}/${series.id}`}
            className={styles.link}
          >
            {series.title}
          </Link>
        </h3>
        {series.description.length > 0 ? (
          <p className={styles.description}>{series.description}</p>
        ) : null}
      </div>

      <div className={styles.footer}>
        <span className={styles.count}>
          {series.testCount} {TEST_NOUN}
          {series.testCount === 1 ? "" : "s"}
        </span>
        {isLocked && onBuy ? (
          <Button
            variant="primary"
            size="sm"
            className={styles.buy}
            isLoading={isBusy}
            onClick={() => onBuy(series.id)}
          >
            {BUY_NOW_LABEL}
          </Button>
        ) : null}
      </div>
    </article>
  );
}

export default TestSeriesCard;
