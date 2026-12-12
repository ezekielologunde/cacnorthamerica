import "server-only";
import type { requireAdmin } from "@/lib/supabase/require-admin";
import { readCount } from "@/lib/adminCount";

type AdminClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

type Count = number | null;

export type AdminStats = {
  year: number;
  contactsWaiting: Count;
  posts: Count;
  events: Count;
  gallery: Count;
  announcements: Count;
  subscribers: Count;
  conventionPeople: Count;
  conventionCheckedIn: Count;
  pilgrimTotal: Count;
  pilgrimNew7d: Count;
};

export async function getAdminStats(service: AdminClient, year: number): Promise<AdminStats> {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const head = { count: "exact", head: true } as const;

  const [
    contactsWaiting, posts, events, gallery, announcements, subscribers,
    conventionPeople, conventionCheckedIn, pilgrimTotal, pilgrimNew7d,
  ] = await Promise.all([
    readCount("contacts", service.from("contact_submissions").select("id", head).eq("archived", false)),
    readCount("posts", service.from("blog_posts").select("id", head)),
    readCount("events", service.from("events").select("id", head)),
    readCount("gallery", service.from("gallery_images").select("id", head).eq("published", true)),
    readCount("announcements", service.from("announcements").select("id", head).eq("active", true)),
    readCount("subscribers", service.from("newsletter_subscribers").select("id", head).eq("active", true)),
    readCount("checkin", service.from("checkin_people").select("id", head).eq("year", year)),
    readCount("checked-in", service.from("checkin_people").select("id", head).eq("year", year).not("checked_in_at", "is", null)),
    readCount("pilgrims", service.from("pilgrimage_registrations").select("id", head)),
    readCount("pilgrims-7d", service.from("pilgrimage_registrations").select("id", head).gte("created_at", weekAgo)),
  ]);

  return {
    year, contactsWaiting, posts, events, gallery, announcements, subscribers,
    conventionPeople, conventionCheckedIn, pilgrimTotal, pilgrimNew7d,
  };
}
