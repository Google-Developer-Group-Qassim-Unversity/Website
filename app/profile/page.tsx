import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Certificates } from "@/components/profile/certificates";
import { Participated } from "@/components/profile/participated";
import { PersonalSignInNotice } from "@/components/profile/personal-signin-notice";
import { ProfileCard } from "@/components/profile/profile-card";
import { MyProjects } from "@/components/projects/my-projects";
import { ProfileForm } from "@/components/profile-form";
import { config } from "@/lib/config";
import { projectsEnabled } from "@/lib/projects-switch";
import { withRedirectParam } from "@/lib/redirect-config";

export const metadata: Metadata = {
  title: "Profile and certificates",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ProfilePage() {
  if (!(await currentUser())) redirect(withRedirectParam("/sign-in", `${config.thisAppUrl}/profile`));

  return (
    <div className="page flex flex-col gap-13 pt-2 lg:gap-22 lg:pt-8">
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:grid-cols-[300px_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-5 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-6">
        {/* First on a phone, beside your card on wider screens: what most people come here for. */}
        <Certificates className="max-md:mb-6 md:col-start-2 md:row-start-1" />
        <div className="md:col-start-1 md:row-span-2 md:row-start-1">
          <ProfileCard />
        </div>
        <div className="flex flex-col gap-3 md:col-start-2 md:row-start-2 md:gap-5 lg:gap-6">
          <PersonalSignInNotice />
          <ProfileForm />
        </div>
      </div>
      {(await projectsEnabled()) ? <MyProjects /> : null}
      <Participated />
    </div>
  );
}
