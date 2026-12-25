"use client";

/** The hosted version, not a tutor's own laptop. Only for what appears after the page has loaded. */
export const isHosted = () => document.documentElement.dataset.hosted !== undefined;

/** What to say when the server didn't answer: `couldnt` is "do that", "save that"… */
export const unreachable = (couldnt: string) =>
  `TuitionSetu couldn't ${couldnt}. ${isHosted() ? "Check your internet connection" : "Check that it's still running on the laptop"}, then try again.`;
