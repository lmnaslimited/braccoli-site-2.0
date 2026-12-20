import { TbenefitChat, TuserSession } from "@repo/middleware/types"

export default function GreetingBanner({ idSession, idContent }: { idSession: TuserSession | null, idContent: TbenefitChat | null }) {
    const LMessage = idSession?.identity?.name
    ? `${idContent?.welcomeBackText ?? "Welcome back"}, ${idSession.identity.name}`
    : idContent?.welcomeNewText ??
      "Welcome! Let’s create your benefit outcome.";

    return <p className="text-lg sm:text-xl font-semibold leading-none">{LMessage}</p>
}

