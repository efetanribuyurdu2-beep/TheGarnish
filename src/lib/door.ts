/** The speakeasy's password, forgiving about case, spaces and the apostrophe ("bee's knees" = "BEES KNEES"). */
const norm = (s: string) => s.toUpperCase().replace(/[^A-Z]/g, "");
export const rightPassword = (input: string, answer: string) => norm(input) === norm(answer);
