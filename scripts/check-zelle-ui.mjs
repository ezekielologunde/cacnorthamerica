// Checks for the Zelle registration UI and email (the client half of paying
// by Zelle; the route itself is pinned by check-zelle-registration.mjs):
// Zelle is the forms' default and is sent as paymentMethod, the radios show
// only when something is owed, the confirmation page shows the Zelle panel
// and chip, the panel reads the recipient from paymentOptions (Zelle first),
// confirmByTransfer emails, and the Zelle email escapes what the visitor typed.
// Bank deposit, which shares all of it, is checked alongside.
// Plain Node script:
//
//   node scripts/check-zelle-ui.mjs
//
// The .tsx files are source-asserted (Node cannot run JSX); the email is
// built for real through a fake fetch for Resend, so nothing leaves the
// process. Exits 1 if any check fails.
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    let target = null;
    if (specifier.startsWith("@/")) target = path.join(root, specifier.slice(2));
    else if (specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !path.extname(specifier)) {
      target = path.join(path.dirname(new URL(context.parentURL).pathname.replace(/^\/(\w:)/, "$1")), specifier);
    }
    if (target && !path.extname(target) && existsSync(`${target}.ts`)) return next(pathToFileURL(`${target}.ts`).href, context);
    return next(specifier, context);
  },
});

process.env.RESEND_API_KEY = "re_check_script_only";
process.env.REGISTRATION_SIGNING_SECRET = "check-script-only-secret";

const emails = [];
globalThis.fetch = async (url, init = {}) => {
  url = String(url);
  if (url.startsWith("https://api.resend.com/")) { emails.push(JSON.parse(init.body)); return Response.json({ id: "email_1" }); }
  throw new Error(`unexpected fetch ${url}`);
};

const { bankDeposit, paymentOptions } = await import("../lib/registrationInfo.ts");
const { sendRegistrationConfirmationEmail } = await import("../lib/registrationEmail.ts");
const { depositReferenceFor, zelleReferenceFor } = await import("../lib/zelleReference.ts");

let failures = 0;
function check(name, ok) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failures++;
}
const tsCode = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const read = (rel) => tsCode(readFileSync(path.join(root, rel), "utf8"));

// ---------- Default and the forms ----------
const choice = read("components/register/PaymentMethodChoice.tsx");
check("DEFAULT_PAYMENT_METHOD is \"zelle\"", /export const DEFAULT_PAYMENT_METHOD: PaymentMethod = "zelle";/.test(choice));
for (const form of ["components/register/RegisterForm.tsx", "components/register/YouthRegisterForm.tsx"]) {
  const src = read(form);
  const name = path.basename(form);
  check(`${name} initialises paymentMethod from DEFAULT_PAYMENT_METHOD`,
    /const \[paymentMethod, setPaymentMethod\] = useState<PaymentMethod>\(DEFAULT_PAYMENT_METHOD\);/.test(src));
  const body = src.split('fetch("/api/register"')[1]?.split("body: JSON.stringify({")[1]?.split("registrants")[0] ?? "";
  check(`${name} sends paymentMethod in the /api/register fetch body`, /^\s*paymentMethod,\s*$/m.test(body));
  check(`${name} renders the payment radios once, only when total > 0`,
    (src.match(/<PaymentMethodChoice\b/g) ?? []).length === 1 && /\{total > 0 && \(\s*<PaymentMethodChoice\b/.test(src));
}

// ---------- Confirmation page ----------
const page = read("app/(site)/[locale]/events/[slug]/register/confirmation/page.tsx");
check("confirmation page treats only awaiting_zelle and awaiting_deposit as awaiting a payment",
  /const awaiting = payment === "awaiting_zelle" \|\| payment === "awaiting_deposit";\s*const byDeposit = payment === "awaiting_deposit";/.test(page));
check("confirmation page renders each panel with the subtotal and its own reference",
  /import \{ ZellePaymentPanel \} from "@\/components\/register\/ZellePaymentPanel";/.test(page) &&
  /\{awaiting && \([\s\S]*?\{zelleRef && <ZellePaymentPanel amountDueCents=\{summary\.totalAmountCents\} zelleRef=\{zelleRef\} \/>\}\s*\{depositRef && <DepositPaymentPanel amountDueCents=\{summary\.totalAmountCents\} depositRef=\{depositRef\} \/>\}/.test(page));
check("confirmation page's awaiting chip names the way to pay",
  /\{awaiting \? \(\s*<span[^>]*>\s*\{byDeposit \? "Awaiting bank deposit" : "Awaiting Zelle payment"\}\s*<\/span>/.test(page));

// ---------- Zelle panel and the single source of the address ----------
const panelRaw = readFileSync(path.join(root, "components/register/ZellePaymentPanel.tsx"), "utf8");
check("ZellePaymentPanel.tsx holds no literal email address",
  !/@gmail\.com/i.test(panelRaw) && !/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/.test(panelRaw));
const panel = tsCode(panelRaw);
check("ZellePaymentPanel reads the recipient from paymentOptions' Zelle entry",
  /import \{ paymentOptions \} from "@\/lib\/registrationInfo";/.test(panel) &&
  /const zelle = paymentOptions\.find\(\(o\) => o\.kind === "zelle"\);/.test(panel) &&
  /const sendTo = recipient \?\? zelle\?\.copyValue \?\? zelle\?\.detail;/.test(panel) && /\{sendTo\}<\/p>/.test(panel) && /copy\("zelle", recipient \?\? zelle\?\.copyValue \?\? sendTo\)/.test(panel));
const depositPanel = readFileSync(path.join(root, "components/register/DepositPaymentPanel.tsx"), "utf8");
check("DepositPaymentPanel takes the account and receipt address from bankDeposit, with no copy of its own",
  ["bank", "accountName", "accountNumber", "receiptEmail"].every((k) => depositPanel.includes(`bankDeposit.${k}`)) && !/\d{6,}|@[a-z]+\.(org|com)/.test(depositPanel));
check("paymentOptions lists Zelle first, with a copyable address",
  paymentOptions[0]?.kind === "zelle" && /@/.test(paymentOptions[0].copyValue ?? "") && paymentOptions[0].detail.includes(paymentOptions[0].copyValue));

// ---------- confirmByTransfer sends the email ----------
const route = read("app/api/register/route.ts");
const confirmByTransfer = route.split("async function confirmByTransfer(")[1]?.split("\nfunction ")[0] ?? "";
check("confirmByTransfer awaits sendRegistrationConfirmationEmail with the method and reference inside if (emailed)",
  /if \(emailed\) \{[^}]*?await sendRegistrationConfirmationEmail\(summary, checkoutUrl, false, undefined, 0, \{ method, reference \}\);/.test(confirmByTransfer));

// ---------- Behaviour: the Zelle email escapes the contact name ----------
const zelleRef = zelleReferenceFor("ui-check-ref");
const summary = {
  ref: "ui-check-ref", year: 2027, registrationType: "individual", churchName: null, contactName: "<b>x</b>",
  contactEmail: "zelle-ui@example.com", contactPhone: "", registrants: [{ n: "Adult Person", c: "adult" }],
  totalAmountCents: 12500, isComplimentary: false, dcc: "Zone 3",
};
const sent = await sendRegistrationConfirmationEmail(summary, "https://example.invalid/confirmation?t=x", false, undefined, 0, { method: "zelle", reference: zelleRef });
const html = emails[0]?.html ?? "";
check("the Zelle email is sent once through Resend", sent === true && emails.length === 1 && emails[0].to === "zelle-ui@example.com");
check("the Zelle email escapes the contact name (&lt;b&gt;x&lt;/b&gt;, never raw <b>x</b>)",
  html.includes("&lt;b&gt;x&lt;/b&gt;") && !html.includes("<b>x</b>"));
check("the Zelle email carries the reference, Awaiting payment, the amount due and the paymentOptions recipient",
  html.includes(zelleRef) && html.includes("Awaiting payment") && html.includes("$125.00") && html.includes(paymentOptions[0].copyValue));

const depositRef = depositReferenceFor("ui-check-ref");
await sendRegistrationConfirmationEmail({ ...summary, registrants: [{ n: "<i>y</i>", c: "adult" }] }, "https://example.invalid/confirmation?t=x", false, undefined, 0, { method: "deposit", reference: depositRef });
const depositHtml = emails[1]?.html ?? "";
check("the deposit email escapes what was typed and carries the account, amount, reference and receipt step",
  !/<b>x<\/b>|<i>y<\/i>/.test(depositHtml) && depositHtml.includes("&lt;i&gt;y&lt;/i&gt;") &&
  [bankDeposit.accountName, bankDeposit.accountNumber, "$125.00", depositRef, "photo of the receipt"].every((x) => depositHtml.includes(x)));

console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
