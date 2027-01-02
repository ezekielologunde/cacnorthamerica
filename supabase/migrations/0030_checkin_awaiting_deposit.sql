-- 0030: bank deposit registrations in cacna.checkin_people.
--
-- !!! Apply ONLY with the site owner's say-so, and BEFORE deploying the code
-- !!! that ships with it: until then a bank deposit registration is saved in
-- !!! the staff sheet only, and is missing from the check-in page.
--
-- Only widens two checks, so every existing row and every other way to pay is
-- unaffected. A registrant who chooses bank deposit (app/api/register/route.ts)
-- is stored as 'awaiting_deposit', with a "DEP-" reference in zelle_ref. Staff
-- mark them paid from /admin/check-in (markPaymentReceived).
--
-- To undo the feature, hide the choice in the forms and leave this in place:
-- rows already saved as 'awaiting_deposit' would fail the old check.

alter table cacna.checkin_people
  drop constraint checkin_people_payment_status_allowed,
  add constraint checkin_people_payment_status_allowed
    check (payment_status in ('free', 'paid', 'awaiting_zelle', 'awaiting_deposit'));

alter table cacna.checkin_people
  drop constraint checkin_people_zelle_ref_check,
  add constraint checkin_people_zelle_ref_check
    check (zelle_ref is null or zelle_ref ~ '^(ZEL|DEP)-[0-9A-HJKMNP-TV-Z]{8}$');
