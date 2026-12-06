"use client";

import { useEffect } from "react";

export function LegacyHomeLinks() {
  useEffect(() => {
    if (window.location.hash === "#projects") window.location.replace("/work");
    if (window.location.hash === "#experience")
      window.location.replace("/about#experience");
  }, []);
  return null;
}
