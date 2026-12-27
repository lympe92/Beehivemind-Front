import { CtaLink } from '../../ui/link-button/link-button.model';

export interface PricingTier {
  name: string;
  /** A price as written, including the currency: "$0", "$5", "Talk to us". */
  price: string;
  /** "forever", "/ month". Omit on a tier with no period. */
  period?: string;
  /** A second price line: "then $5 / month", under a price that is an offer. */
  then?: string;
  /** Marks the common choice: a 2px ink edge and a flag. At most one tier. */
  featured?: boolean;
  /** Who the tier is for, in one sentence. Read before the list. */
  forWhom: string;
  /** What this tier lifts. Four to five lines. */
  includes: string[];
  cta: CtaLink;
  /** One line under the button: "No card needed". */
  note?: string;
}

/** A box between the band's title and its tiers: an offer that holds for every tier's reader. */
export interface PricingOffer {
  label: string;
  title: string;
  text: string;
  cta: CtaLink;
}
