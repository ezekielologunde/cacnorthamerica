import { SITE } from "@/lib/site";

// Who to reach when a registration form can't do its job. The pages render it
// and pass it to the forms, so lib/site stays out of the browser bundle.

export function ContactHelp() {
  return (
    <ul className="reg-help">
      <li>Email <a href={`mailto:${SITE.email}?subject=Convention%20registration%20help`}>{SITE.email}</a></li>
      <li>Call <a href={`tel:${SITE.telephone}`}>{SITE.telephone}</a></li>
    </ul>
  );
}
