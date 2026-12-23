import type { Metadata } from "next";
import { fetchEvents } from "@/lib/api/api";
import { APP_STORE_ID } from "@/lib/app-stores";
import { config } from "@/lib/config";
import { getLanguageFromCookies } from "@/lib/server-i18n";
import { eventAppArgument } from "@/lib/universal-links";
import { EventDetailContent } from "./event-detail-content";

interface EventDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const appArgument = eventAppArgument(config.thisAppUrl, id);
  const itunes: Metadata["itunes"] = appArgument
    ? { appId: APP_STORE_ID, appArgument }
    : { appId: APP_STORE_ID };

  try {
    const events = await fetchEvents();
    const event = events.find((e) => e.id === parseInt(id, 10));

    if (!event || event.status === "draft") {
      return { title: "Event", itunes };
    }

    const plainDescription = event.description?.replace(/\s+/g, " ").trim();

    return {
      title: event.name,
      description:
        (plainDescription && plainDescription.slice(0, 160)) ||
        `Details for ${event.name}, a GDG on Campus event.`,
      alternates: {
        canonical: `/events/${event.id}`,
      },
      itunes,
      openGraph: event.image_url
        ? { images: [event.image_url] }
        : undefined,
    };
  } catch {
    return { title: "Event", itunes };
  }
}

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { id } = await params;
  const lang = await getLanguageFromCookies();

  return (
    <EventDetailContent id={id} lang={lang} />
  );
}
