import { academyApplicationHref } from "@/lib/academy-application";
import { site } from "@/content/site";

export function AcademyWaitlist() {
  return (
    <section
      id="apply"
      aria-labelledby="academy-application-title"
      className="relative rounded-2xl border-2 border-[#26201b] bg-[#fbf8f3] p-6 shadow-[2px_2px_0px_#26201b] sm:p-8 md:p-10"
    >
      <div className="border-b-2 border-[#26201b]/15 pb-5">
        <p className="font-mono text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1b4332]">
          Cohort 1 Application
        </p>
        <h3 id="academy-application-title" className="mt-1 font-mono text-[22px] font-extrabold tracking-tight text-[#26201b] sm:text-[26px]">
          Apply for the Next Mentorship Cohort
        </h3>
      </div>

      <p id="academy-application-help" className="mt-5 max-w-[64ch] text-[14px] leading-relaxed text-[#26201b]/80">
        Open a prepared draft in your email app, fill in your details, and send it to Richard. This page does not send or save your application.
      </p>
      <ul className="mt-4 flex list-none flex-wrap gap-2" aria-label="What to include">
        {["Your name", "Engineering background", "Learning focus", "Mentorship goals"].map((item) => (
          <li key={item} className="rounded-full border border-[#26201b]/20 bg-white px-3 py-1.5 font-mono text-[11.5px] font-bold text-[#26201b]/80">
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={academyApplicationHref(site.email)}
          aria-describedby="academy-application-help"
          className="scale-btn-next !px-6 !py-2.5 !text-[14px]"
        >
          <span>Open application draft</span>
          <span aria-hidden>↗</span>
        </a>
        <p className="min-w-0 font-mono text-[12px] leading-relaxed text-[#26201b]/80">
          No email app? Start a new email in your webmail to{" "}
          <span className="break-all font-bold text-[#1b4332]">{site.email}</span>.
        </p>
      </div>
    </section>
  );
}
