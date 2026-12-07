"use client";

import { HomePage } from "../views/HomePage";

// `?reveal=0` (or false/no/off) is read client-side by HomePage, so this page
// can be prerendered as static HTML.
export default function Page() {
  return <HomePage />;
}
