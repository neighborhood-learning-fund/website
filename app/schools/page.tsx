import Link from "next/link";
import { CopyBlock } from "@/components/CopyBlock";
import { org } from "@/lib/config";

export const metadata = {
  title: "For schools and parent associations",
  description:
    "PTAs, parent coordinators and teachers: help NYC families get free tutoring scholarships of up to $1,700. Flyers and newsletter text in English, Spanish and Chinese.",
  alternates: { canonical: "/schools" },
};

const BLURBS = [
  {
    label: "English",
    lang: "en",
    text: "Free tutoring for NYC students: Neighborhood Learning Fund, a New York nonprofit, will pay for tutoring of up to $1,700 per student per year, paid straight to an approved tutoring center. Reading, math, homework help, test prep and more. Public school students come first, many families qualify, and it is free to apply. Join the interest list (two minutes) at neighborhoodlearningfund.org/families. Applications open in spring 2027 and tutoring starts in September.",
  },
  {
    label: "Español",
    lang: "es",
    text: "Tutoría gratis para estudiantes de NYC: Neighborhood Learning Fund, una organización sin fines de lucro de Nueva York, pagará hasta $1,700 por estudiante al año en tutoría, directamente a un centro aprobado. Lectura, matemáticas, ayuda con tareas, preparación para exámenes y más. Los estudiantes de escuelas públicas tienen prioridad, muchas familias califican y solicitar es gratis. Más información: neighborhoodlearningfund.org/es/guides/free-tutoring-nyc. Las solicitudes abren en la primavera de 2027 y la tutoría empieza en septiembre.",
  },
  {
    label: "中文",
    lang: "zh-Hans",
    text: "纽约市学生免费补习：纽约非营利组织 Neighborhood Learning Fund 将为学生支付补习费用，每人每年最高1,700美元，直接支付给经批准的补习中心。包括阅读、数学、功课辅导、考试准备等。公立学校学生优先，很多家庭都符合条件，申请免费。中文说明：neighborhoodlearningfund.org/zh/guides/free-tutoring-nyc。2027年春季开放申请，9月开始补习。",
  },
];

const FLYERS = [
  { href: "/flyers/en.pdf", label: "English flyer (PDF)" },
  { href: "/flyers/es.pdf", label: "Spanish flyer (PDF)" },
  { href: "/flyers/zh.pdf", label: "Chinese flyer (PDF)" },
];

export default function Schools() {
  return (
    <>
      <section className="section">
        <div className="wrap grid-2" style={{ alignItems: "start", gap: 56 }}>
          <div>
            <div className="eyebrow">For schools and parent associations</div>
            <h1 className="page-title">Help your families get free tutoring.</h1>
            <p className="lede">
              We pay for tutoring for NYC students, up to ${org.awardCap.toLocaleString()} per student per year, sent
              straight to an approved tutoring center. Public school students come first. The money comes from a federal
              tax credit, not from families or schools.
            </p>
            <div className="btn-row">
              <a href="#materials" className="btn">Get the flyer and newsletter text</a>
              <a href={`mailto:${org.email}?subject=Info%20session%20for%20our%20PTA`} className="btn secondary">
                Book a 10-minute info session
              </a>
            </div>
          </div>
          <div className="card">
            <h3>Three ways your PTA can help</h3>
            <ol className="muted">
              <li>Run our short blurb in your newsletter or family email, or send home the flyer.</li>
              <li>Give us 10 minutes at a PA/PTA meeting, in person or on video.</li>
              <li>Tell us which tutoring centers your families already use, so we can invite them to become providers.</li>
            </ol>
            <p className="small muted">
              We never ask PTAs to fundraise for us, collect family information or endorse us. Families apply directly.
            </p>
          </div>
        </div>
      </section>

      <section className="section alt" id="materials">
        <div className="wrap narrow">
          <h2>Flyers to print or email</h2>
          <p className="muted">One page, letter size, with a QR code families can scan to join the interest list.</p>
          <div className="btn-row">
            {FLYERS.map((f) => (
              <a key={f.href} href={f.href} className="btn secondary" target="_blank" rel="noopener">
                {f.label}
              </a>
            ))}
          </div>

          <h2 style={{ marginTop: 48 }}>Newsletter and email text</h2>
          <p className="muted">Paste as is, or shorten it. Each version links to a page in the same language.</p>
          <div className="copy-list">
            {BLURBS.map((b) => (
              <CopyBlock key={b.label} label={b.label} text={b.text} lang={b.lang} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap narrow faq">
          <h2>Good to know</h2>
          <details open>
            <summary>Sharing it within DOE rules</summary>
            <p>
              Chancellor&apos;s Regulation A-660 covers parent association communications. Share our blurb through your
              PA/PTA channels as PA business, as you would any community resource. For flyers posted in the building or
              sent home in backpacks, give the flyer to your principal first: materials for posting or distribution go
              to the principal for review.
            </p>
          </details>
          <details>
            <summary>Who qualifies and what it covers</summary>
            <p>
              NYC students in kindergarten through grade 12 with household income at or under the federal limit (300% of
              the area median income). Scholarships cover in-person tutoring at approved providers: reading, math,
              homework help, writing, science, test prep and special-needs support. See{" "}
              <Link href="/families">the families page</Link> for details.
            </p>
          </details>
          <details>
            <summary>How awards are decided</summary>
            <p>
              If there isn&apos;t enough money for every eligible student, we fund last year&apos;s students first, then
              their brothers and sisters, then everyone else: public school students first and lowest household income
              first. Exact ties go to a random draw. Donors and providers never choose. <Link href="/faq">More in the FAQ</Link>.
            </p>
          </details>
          <details>
            <summary>Teachers and counselors</summary>
            <p>
              You can point any family to <Link href="/families">neighborhoodlearningfund.org/families</Link>. You don&apos;t
              need to refer or certify anyone, and we never ask schools for student records.
            </p>
          </details>
          <details>
            <summary>Tutoring centers your families already use</summary>
            <p>
              Send them to <Link href="/providers">our provider page</Link>, or email us their name and we&apos;ll reach
              out: <a href={`mailto:${org.email}`}>{org.email}</a>.
            </p>
          </details>
        </div>
      </section>
    </>
  );
}
