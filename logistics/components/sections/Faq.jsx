import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

const faqs = [
  {
    question: "What can I use in the platform today?",
    answer:
      "You can create an account, set up an organization workspace, manage role-based member access, and invite teammates. Dispatch, fleet, tracking, billing, and analytics modules are planned, not available in this release.",
  },
  {
    question: "Can I manage vehicles or shipments right now?",
    answer:
      "Not yet. Vehicle, driver, shipment, dispatch, and live tracking tools are on the roadmap. The current release focuses on account, workspace, and team foundations.",
  },
  {
    question: "How do workspace roles work?",
    answer:
      "Owners and admins can read, invite, and manage members. Dispatchers and viewers can read the member directory. Drivers do not receive member-directory access.",
  },
  {
    question: "How long do team invitations last?",
    answer:
      "Invitation links are single-use, bound to the invited email address, and expire seven days after they are sent.",
  },
  {
    question: "Can I sign in with Google?",
    answer:
      "Yes. Google sign-in is available alongside email and password for account creation and login.",
  },
  {
    question: "How do I get started?",
    answer:
      "Create an account, verify your email if prompted, set up an organization workspace, and invite teammates with the appropriate role.",
  },
];

export function Faq() {
  return (
    <section
      className="landing-section landing-faq"
      id="faq"
      aria-labelledby="faq-title"
    >
      <Container className="landing-faq__grid">
        <div className="landing-faq__intro" data-motion="reveal">
          <SectionHeading
            eyebrow="Questions, answered"
            title="Know what is ready today."
            titleId="faq-title"
            description="A quick guide to the current workspace foundation and what is still planned."
          />
          <Link className="landing-text-link" href="/signup">
            Get started
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="landing-faq-list" data-motion="stagger-group">
          {faqs.map((faq) => (
            <details
              className="landing-faq-item"
              data-motion="stagger-item"
              key={faq.question}
            >
              <summary>
                <span>{faq.question}</span>
                <ChevronDown size={19} aria-hidden="true" />
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
