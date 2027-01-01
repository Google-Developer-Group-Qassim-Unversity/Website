import { notFound } from "next/navigation";
import { AlertTriangle, CalendarDays, CalendarPlus, Clock, Globe, Hourglass, MapPin, QrCode, Ticket, Users, Video, type LucideIcon } from "lucide-react";
import { AcceptedMeetingLinkButton } from "@/components/accepted-meeting-link-button";
import { EventCard, EventRow, EventState } from "@/components/event-card";
import { EventContentDialog } from "@/components/event-content-dialog";
import { EventLevel } from "@/components/event-level";
import { EventPoster } from "@/components/event-poster";
import { EventSignupButton } from "@/components/event-signup-button";
import { EventCertificate } from "@/components/profile/event-certificate";
import { ProjectInvite } from "@/components/projects/project-invite";
import { ProjectSection } from "@/components/projects/project-section";
import { Ribbon } from "@/components/ribbon";
import { SectionHeader } from "@/components/section-header";
import { ShareButton } from "@/components/share-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchEvents } from "@/lib/api/api";
import type { ApiEventItem } from "@/lib/api/types";
import { eventDay, eventTime, eventWhen, isDaily } from "@/lib/event-dates";
import {
  buildGoogleCalendarUrl,
  getEffectiveRegistrationStatus,
  getEventPhase,
  isPastPublicEvent,
  isPublicEventLocation,
  isUpcomingOrLivePublicEvent,
  eventPlace,
} from "@/lib/event-utils";
import { getTranslation } from "@/lib/server-i18n";
import type { Language } from "@/lib/translations";
import { cn } from "@/lib/utils";

// Draft events stay hidden (404); cancelled events are accessible directly with a clear notice.
const VISIBLE_STATUSES: ApiEventItem["status"][] = ["published", "cancelled"];

function isSafeHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function linkify(text: string) {
  const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)/g;

  const parts = text.split(urlRegex);

  return parts
    .filter(Boolean)
    .map((part, i) => {
      const isUrl =
        /^https?:\/\//i.test(part) || /^www\./i.test(part);

      if (!isUrl) return <span key={i}>{part}</span>;

      const href = /^https?:\/\//i.test(part) ? part : `https://${part}`;

      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-blue-ink underline underline-offset-2 hover:text-blue-ink transition-colors"
        >
          {part}
        </a>
      );
    });
}

export async function EventDetailContent({ id, lang }: { id: string; lang: Language }) {
  const t = (key: string) => getTranslation(lang, key);

  const events = await fetchEvents();
  const visibleEvents = events.filter((e) => VISIBLE_STATUSES.includes(e.status));
  const event = visibleEvents.find((e) => e.id === parseInt(id, 10));

  if (!event) {
    notFound();
  }

  const isCancelled = event.status === "cancelled";
  const isPublished = event.status === "published";
  const phase = getEventPhase(event);
  const isOnline = event.location_type === "online";
  const canRegister = isPublished && getEffectiveRegistrationStatus(event) === "open";
  const when = isCancelled ? null : eventWhen(event, lang);
  const time = eventTime(event, lang);
  const place = eventPlace(event);

  // No registration required for this event: safe to offer adding it to Google Calendar
  const showAddToCalendar =
    isPublished && phase !== "ended" && event.form_type === "none";
  const showMeetingLink =
    isPublished &&
    phase !== "ended" &&
    !!event.meeting_url &&
    isSafeHttpUrl(event.meeting_url);
  const showAcceptedMeetingLink =
    isPublished &&
    phase !== "ended" &&
    !showMeetingLink &&
    event.location_type === "online" &&
    event.meeting_url_visibility === "accepted" &&
    event.form_id != null;
  const showSignup =
    isPublished &&
    phase !== "ended" &&
    event.form_id != null &&
    event.form_type != null &&
    event.form_type !== "none";

  // The backend ships published rows only; the safety guard skips anything
  // unsafe at the last moment, silently.
  const contentLinks = isCancelled
    ? []
    : (event.content_links ?? []).filter(
        (link) => link.published && isSafeHttpUrl(link.url)
      );

  const more = events
    .filter((other) => other.id !== event.id && isUpcomingOrLivePublicEvent(other))
    .sort((a, b) => a.start_datetime.localeCompare(b.start_datetime));
  const moreEvents = (more.length > 0 ? more : events
    .filter((other) => other.id !== event.id && isPastPublicEvent(other))
    .sort((a, b) => b.start_datetime.localeCompare(a.start_datetime))).slice(0, 4);

  return (
    <>
      {/* Its own layer above what follows, so the phone's fixed register bar is never under the other events' cards. */}
      <div className="relative isolate z-1 overflow-x-clip">
        <Ribbon
          fullBleed
          box={[1700, 130]}
          stroke={26}
          d="M 1780 62 C 1600 20, 1400 90, 1200 60 C 1050 38, 920 16, 856 48 C 800 80, 850 116, 888 88 C 926 54, 846 18, 740 34 C 520 62, 300 100, -80 40"
          className="absolute -top-1 left-1/2 -z-10 h-32.5 w-[1700px] max-w-none -translate-x-1/2 max-lg:hidden"
        />
        <Ribbon
          box={[390, 70]}
          stroke={14}
          d="M 410 22 C 350 60, 300 4, 230 16 C 180 24, 110 4, 104 38 C 102 62, 140 62, 136 38 C 130 10, 60 18, -20 48"
          className="absolute -top-1.5 left-0 -z-10 h-auto w-full md:hidden"
        />
        <div className="page grid grid-cols-[132px_minmax(0,1fr)] items-start gap-x-4 gap-y-4.5 pt-13 md:gap-y-8 md:grid-cols-[320px_minmax(0,1fr)] md:gap-8 md:pt-6 lg:grid-cols-[440px_minmax(0,1fr)] lg:gap-14 lg:pt-30">
          <EventPoster event={event} sizes="(max-width: 767px) 100vw, 440px" priority zoom className="w-full rounded-3xl shadow-card md:sticky md:top-26 md:rounded-4xl" />

          {/* On a phone the name stands beside the poster and the rest runs under both; a tap opens the poster whole. */}
          <div className="min-w-0 max-md:contents">
            <div className="min-w-0">
            <div className="flex flex-wrap gap-1.5">
              <EventState event={event} />
              {when ? <Badge variant="secondary">{when}</Badge> : null}
              {event.level ? <Badge variant="secondary"><EventLevel level={event.level} className="text-[13px] font-bold text-ink-2" /></Badge> : null}
            </div>
            <h1 className={cn(event.name.length > 40 ? "text-xl" : "text-2xl", "mt-2 leading-[1.3] font-black text-balance wrap-break-word text-foreground ltr:tracking-tight md:mt-3 md:text-[clamp(34px,4.6vw,60px)] md:leading-[1.25]")}>
              <bdi>{event.name}</bdi>
            </h1>
            </div>

            <div className="min-w-0 max-md:col-span-2">

            {isCancelled && (
              <Alert variant="destructive" className="max-md:mb-4.5 md:mt-5">
                <AlertTriangle />
                <AlertTitle>{t("eventDetail.cancelledNoticeTitle")}</AlertTitle>
                <AlertDescription>{t("eventDetail.cancelledNoticeDescription")}</AlertDescription>
              </Alert>
            )}

            <dl className="mb-4.5 divide-line rounded-3xl bg-card px-4 py-1.5 shadow-card max-md:divide-y md:my-6.5 md:grid md:grid-cols-2 md:gap-3 md:bg-transparent md:p-0 md:shadow-none">
              <Fact icon={CalendarDays} tone="bg-blue-soft text-blue-ink" label={t("eventDetail.date")}>{eventDay(event, lang, "long")}</Fact>
              {time ? (
                <Fact icon={Clock} tone="bg-yellow-soft text-yellow-ink" label={t("eventDetail.time")}>
                  {time}{isDaily(event) ? ` ${t("eventDetail.daily")}` : null}
                </Fact>
              ) : null}
              {isPublicEventLocation(event.location_type) && place ? (
                <Fact icon={isOnline ? Video : MapPin} tone="bg-red-soft text-red-ink" label={t("eventDetail.place")}><bdi>{place}</bdi></Fact>
              ) : null}
              {isPublicEventLocation(event.location_type) ? (
                <Fact icon={isOnline ? Globe : Users} tone="bg-green-soft text-green-ink" label={t("eventDetail.attendance")}>{t(isOnline ? "eventDetail.online" : "eventDetail.inPerson")}</Fact>
              ) : null}
            </dl>

            {isPublished && phase !== "upcoming" ? <EventCertificate eventId={event.id} /> : null}

            {/* With nothing else in its row, sharing stands beside the calendar on a phone. */}
            <div className={cn("flex flex-col gap-2.5", showAddToCalendar && !showSignup && contentLinks.length === 0 && "max-md:flex-row max-md:flex-wrap")}>
              {showMeetingLink && (
                <Button asChild size="lg" className="max-md:basis-full">
                  <a href={event.meeting_url!} target="_blank" rel="noopener noreferrer nofollow">
                    <Video />
                    {phase === "live" ? t("eventDetail.joinMeeting") : t("eventDetail.meetingLink")}
                  </a>
                </Button>
              )}
              {showAcceptedMeetingLink && (
                <AcceptedMeetingLinkButton formId={event.form_id!} phase={phase} joinLabel={t("eventDetail.joinMeeting")} linkLabel={t("eventDetail.meetingLink")} />
              )}
              {showAddToCalendar && (
                <Button asChild variant={showMeetingLink ? "outline" : "default"} size="lg" className="max-md:flex-auto">
                  <a href={buildGoogleCalendarUrl(event)} target="_blank" rel="noopener noreferrer nofollow">
                    <CalendarPlus />
                    {t("eventDetail.addToCalendar")}
                  </a>
                </Button>
              )}
              {showSignup && contentLinks.length > 0 && <EventContentDialog links={contentLinks} lang={lang} variant="tonal" />}
              {/* While registration is open, a phone keeps this row in reach at the bottom of the screen. */}
              <div
                data-action-bar={showSignup && canRegister ? "" : undefined}
                className={cn(
                  "flex gap-2.5",
                  showSignup && canRegister && "max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-30 max-md:rounded-t-4xl max-md:bg-card max-md:px-4 max-md:pt-3.5 max-md:pb-[max(18px,env(safe-area-inset-bottom))] max-md:shadow-float",
                )}
              >
                {!showSignup && contentLinks.length > 0 && <EventContentDialog links={contentLinks} lang={lang} className="flex-1" />}
                {showSignup && <EventSignupButton event={event} className="flex-1 [&_[data-slot=button]:first-child]:h-12 [&_[data-slot=button]:first-child]:text-base" />}
                <ShareButton title={event.name} label={t("eventDetail.share")} copiedLabel={t("eventDetail.linkCopied")} className="max-md:w-12 max-md:px-0" />
              </div>
            </div>

            {showSignup && canRegister && !isOnline ? (
              <section className="mt-6.5 rounded-3xl bg-card px-4 py-5.5 shadow-card md:px-6">
                <h2 className="text-xl leading-7 font-extrabold text-foreground max-md:px-1">{t("eventDetail.steps")}</h2>
                <ol className="mt-3.5 grid grid-cols-3 gap-2.5">
                  <Step icon={Ticket} tone="bg-[image:var(--pill)] text-pill-ink">{t("eventDetail.stepRegister")}</Step>
                  <Step icon={Hourglass} tone="bg-blue-soft text-blue-ink">{t("eventDetail.stepWait")}</Step>
                  <Step icon={QrCode} tone="bg-green-soft text-green-ink">{t("eventDetail.stepScan")}</Step>
                </ol>
              </section>
            ) : null}

            <section className="mt-8.5">
              <h2 className="mb-2 text-xl leading-7 font-extrabold text-foreground">{t("eventDetail.about")}</h2>
              {event.description ? (
                <div className="flex max-w-[62ch] flex-col gap-3 text-[17px] leading-[1.75] wrap-break-word">
                  {event.description.trim().split(/\n\s*\n/).map((paragraph, i) => (
                    <p key={i} className="align-page whitespace-pre-wrap" dir="auto">{linkify(paragraph)}</p>
                  ))}
                </div>
              ) : (
                <p className="text-ink-3">{t("eventDetail.noDescription")}</p>
              )}
            </section>

            {isPublished && phase !== "upcoming" ? <ProjectInvite eventId={event.id} /> : null}
            </div>
          </div>
        </div>
      </div>

      <ProjectSection eventId={event.id} title={t("projects.event.title")} lang={lang} className="page mt-13 lg:mt-22" />

      {moreEvents.length > 0 ? (
        <section className="page mt-13 lg:mt-22">
          <SectionHeader title={t(more.length > 0 ? "eventDetail.more" : "home.lately")} link={{ href: "/events", label: t("home.allEvents") }} />
          <EventRow>
            {moreEvents.map((other) => <EventCard key={other.id} event={other} past={more.length === 0} />)}
          </EventRow>
        </section>
      ) : null}
    </>
  );
}

function Fact({ icon: Icon, tone, label, children }: { icon: LucideIcon; tone: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-2.5 max-md:[&>:last-child]:pt-1 md:gap-2.5 md:rounded-[20px] md:bg-card md:p-3.5 md:shadow-card md:max-lg:flex-col lg:items-center lg:gap-3.5 lg:p-4">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-[10px] md:size-10 md:rounded-[14px]", tone)}>
        <Icon className="size-4.5 md:size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 max-md:flex max-md:flex-1 max-md:items-baseline max-md:gap-3">
        <dt className="text-[13px] leading-[18px] text-ink-3 max-md:w-21 max-md:shrink-0 max-md:text-[15px]">{label}</dt>
        <dd className="min-w-0 text-base leading-6 font-bold text-balance wrap-break-word text-foreground lg:text-[17px]">{children}</dd>
      </span>
    </div>
  );
}

/** One step of registering, joined to the one before it by a line. */
function Step({ icon: Icon, tone, children }: { icon: LucideIcon; tone: string; children: React.ReactNode }) {
  return (
    <li className="relative text-center text-[15px] leading-snug font-bold text-foreground not-first:before:absolute not-first:before:-start-[calc(50%-30px)] not-first:before:top-[23px] not-first:before:h-0.5 not-first:before:w-[calc(100%-60px)] not-first:before:bg-line-strong">
      <span className={cn("relative mx-auto mb-2 grid size-12 place-items-center rounded-full", tone)}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      {children}
    </li>
  );
}
