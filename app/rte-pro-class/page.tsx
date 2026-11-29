import { notFound } from 'next/navigation';

export const metadata = {
  robots: 'noindex, nofollow',
};

/** Retired. The Nov 23 class link /rte-pro-nov23 is expired. */
export default function RetiredRteProClassPage() {
  notFound();
}
