const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";
const GREEN = "\x1b[32m";
const BLUE = "\x1b[34m";
const YELLOW = "\x1b[33m";
const RED = "\x1b[31m";
const DIM = "\x1b[2m";

let currentStep = 0;
let totalSteps = 9;

export function setTotalSteps(n: number) {
  totalSteps = n;
}

export function step(message: string) {
  currentStep++;
  console.log(`\n${BLUE}${BOLD}[${currentStep}/${totalSteps}]${RESET} ${message}`);
}

export function success(message: string) {
  console.log(`  ${GREEN}✓${RESET} ${message}`);
}

export function info(message: string) {
  console.log(`  ${DIM}→${RESET} ${message}`);
}

export function warn(message: string) {
  console.log(`  ${YELLOW}!${RESET} ${message}`);
}

export function error(message: string) {
  console.error(`  ${RED}✗${RESET} ${message}`);
}

export function banner(appName: string) {
  console.log(`
${BOLD}╔═══════════════════════════════════════╗
║         App Factory Generator         ║
╚═══════════════════════════════════════╝${RESET}
  ${DIM}Generating:${RESET} ${BOLD}${appName}${RESET}
`);
}

export function done(outputDir: string, appSlug: string) {
  console.log(`
${GREEN}${BOLD}═══════════════════════════════════════
  Generation complete!
═══════════════════════════════════════${RESET}

  ${BOLD}Next steps:${RESET}

  1. ${DIM}cd${RESET} ${outputDir}
  2. Edit ${BOLD}.env${RESET} with your real Neon DB URL and NextAuth secret
  3. ${DIM}npx prisma db push${RESET}
  4. ${DIM}npx prisma db seed${RESET}
  5. ${DIM}npm run dev${RESET}

  ${DIM}Login:${RESET} admin@${appSlug}.com / changeme123
`);
}
