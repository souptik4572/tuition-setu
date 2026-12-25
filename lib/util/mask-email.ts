/** "mita@example.com" → "m•••@example.com" (H3). */
export const maskEmail = (email: string) => email.trim().replace(/^(.)[^@]*/u, "$1•••");
