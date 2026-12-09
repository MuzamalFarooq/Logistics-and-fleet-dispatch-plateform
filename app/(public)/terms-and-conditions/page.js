import Link from "next/link";
import { LegalDocument } from "@/components/legal/LegalDocument";

export const metadata = {
  title: {
    absolute: "Terms & Conditions · CargoNex",
  },
  description:
    "Terms and Conditions governing access to and use of the CargoNex logistics and fleet dispatch workspace platform.",
  alternates: {
    canonical: "/terms-and-conditions",
  },
  openGraph: {
    type: "website",
    url: "/terms-and-conditions",
    title: "Terms & Conditions · CargoNex",
    description:
      "Terms and Conditions governing access to and use of the CargoNex logistics and fleet dispatch workspace platform.",
    siteName: "CargoNex",
  },
  twitter: {
    card: "summary",
    title: "Terms & Conditions · CargoNex",
    description:
      "Terms and Conditions governing access to and use of the CargoNex logistics and fleet dispatch workspace platform.",
  },
};

const sections = [
  {
    id: "introduction-and-acceptance",
    title: "Introduction and acceptance of terms",
    shortTitle: "Acceptance",
  },
  {
    id: "description-of-services",
    title: "Description of CargoNex services",
    shortTitle: "Services",
  },
  {
    id: "registration-and-accounts",
    title: "User registration and account responsibilities",
    shortTitle: "Accounts",
  },
  {
    id: "google-sign-in-and-authentication",
    title: "Google Sign-In and account authentication",
    shortTitle: "Google Sign-In",
  },
  {
    id: "business-and-workspace-management",
    title: "Business and workspace management",
    shortTitle: "Workspaces",
  },
  {
    id: "user-roles-and-permissions",
    title: "User roles and permissions",
    shortTitle: "Roles",
  },
  {
    id: "fleet-shipment-and-dispatch-operations",
    title: "Fleet, vehicle, shipment, and dispatch operations",
    shortTitle: "Fleet & dispatch",
  },
  {
    id: "customer-data-ownership",
    title: "Company, fleet, driver, and shipment data ownership",
    shortTitle: "Data ownership",
  },
  {
    id: "user-responsibilities-and-acceptable-use",
    title: "User responsibilities and acceptable use",
    shortTitle: "Acceptable use",
  },
  {
    id: "prohibited-activities",
    title: "Prohibited activities",
    shortTitle: "Prohibited use",
  },
  {
    id: "data-accuracy",
    title: "Data accuracy and user responsibilities",
    shortTitle: "Data accuracy",
  },
  {
    id: "subscription-plans-and-billing",
    title: "Subscription plans, billing, and payments",
    shortTitle: "Billing",
  },
  {
    id: "third-party-integrations",
    title: "Third-party services and integrations",
    shortTitle: "Third parties",
  },
  {
    id: "service-availability-and-maintenance",
    title: "Service availability and maintenance",
    shortTitle: "Availability",
  },
  {
    id: "intellectual-property",
    title: "Intellectual property rights",
    shortTitle: "IP rights",
  },
  {
    id: "suspension-and-termination",
    title: "Account suspension and termination",
    shortTitle: "Termination",
  },
  {
    id: "limitation-of-liability",
    title: "Limitation of liability",
    shortTitle: "Liability",
  },
  {
    id: "disclaimer-of-warranties",
    title: "Disclaimer of warranties",
    shortTitle: "Warranties",
  },
  {
    id: "indemnification",
    title: "Indemnification",
    shortTitle: "Indemnification",
  },
  {
    id: "changes-to-these-terms",
    title: "Changes to these terms",
    shortTitle: "Changes",
  },
  {
    id: "governing-law-and-disputes",
    title: "Governing law and dispute resolution",
    shortTitle: "Governing law",
  },
  {
    id: "contact-information",
    title: "Contact information",
    shortTitle: "Contact",
  },
];

function Placeholder({ children }) {
  return <span className="legal-placeholder">{children}</span>;
}

export default function TermsAndConditionsPage() {
  return (
    <LegalDocument
      title="Terms & Conditions"
      description="These Terms & Conditions govern your access to and use of the CargoNex platform, including account authentication, organization workspaces, team invitations, and future operational modules."
      lastUpdated="December 9, 2026"
      effectiveDate="December 2, 2026"
      sections={sections}
    >
      <div className="legal-notice-banner" role="note">
        <strong>Platform status and operator configuration notice</strong>
        <p>
          CargoNex currently provides account creation, Google and password
          authentication, organization workspaces, role-based access, and
          team invitations. Fleet, dispatch, tracking, and billing modules are
          planned for future releases. Bracketed items such as{" "}
          <Placeholder>[Company Legal Name]</Placeholder> indicate operator
          business details to be completed before commercial launch.
        </p>
      </div>

      <section
        className="legal-section"
        id="introduction-and-acceptance"
        aria-labelledby="heading-introduction-and-acceptance"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            01
          </span>
          <h2 id="heading-introduction-and-acceptance">
            Introduction and acceptance of terms
          </h2>
        </div>
        <p>
          These Terms &amp; Conditions (&ldquo;Terms&rdquo;) form a legally
          binding agreement between you (and, where you act on behalf of a
          company or organization, that organization) and{" "}
          <Placeholder>[Company Legal Name]</Placeholder> (&ldquo;CargoNex,&rdquo;
          &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;), operator of
          the CargoNex Logistics &amp; Fleet Dispatch Management platform (also
          presented in parts of the interface as Fleet Operations) at{" "}
          <a
            className="legal-inline-link"
            href="https://cargonex.muzamal.site"
          >
            https://cargonex.muzamal.site
          </a>
          .
        </p>
        <p>
          By creating an account, clicking &ldquo;Continue with Google,&rdquo;
          accepting a workspace invitation, or otherwise accessing CargoNex, you
          agree to be bound by these Terms and acknowledge our{" "}
          <Link className="legal-inline-link" href="/privacy-policy">
            Privacy Policy
          </Link>
          . If you do not agree to these Terms, do not access or use the
          platform.
        </p>
        <p>
          If you enter into these Terms on behalf of an organization, you
          represent that you have the legal authority to bind that organization.
        </p>
      </section>

      <section
        className="legal-section"
        id="description-of-services"
        aria-labelledby="heading-description-of-services"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            02
          </span>
          <h2 id="heading-description-of-services">
            Description of CargoNex services
          </h2>
        </div>
        <p>
          CargoNex is a multi-tenant Software-as-a-Service (SaaS) platform for
          logistics and fleet operations teams.
        </p>
        <ul>
          <li>
            <strong>Current workspace foundation:</strong> The current release
            provides account registration, email verification, password reset,
            Google Sign-In, organization workspace setup, role-based access
            control (Owner, Admin, Dispatcher, Driver, and Viewer), and
            single-use, email-bound team invitations.
          </li>
          <li>
            <strong>Planned operational modules:</strong> Shipments and
            dispatch scheduling, fleet and vehicle records, driver assignment
            workflows, route and stop tracking, and cost/billing reporting are
            planned for future releases and are not available in the current
            release unless explicitly enabled in your workspace.
          </li>
          <li>
            <strong>Evolving service:</strong> We may introduce, update, or
            deprecate features over time as the platform develops.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="registration-and-accounts"
        aria-labelledby="heading-registration-and-accounts"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            03
          </span>
          <h2 id="heading-registration-and-accounts">
            User registration and account responsibilities
          </h2>
        </div>
        <p>
          To use CargoNex workspaces, you must register for an account and
          provide accurate, current information.
        </p>
        <ul>
          <li>
            <strong>Eligibility:</strong> You must be at least{" "}
            <Placeholder>[Minimum Age, e.g., 18]</Placeholder> years old and
            legally able to enter into a binding contract to register an
            account.
          </li>
          <li>
            <strong>Email verification:</strong> Accounts created with an email
            and password must verify their email address using the single-use
            verification link before signing in.
          </li>
          <li>
            <strong>Credential security:</strong> You are responsible for
            maintaining the confidentiality of your password (minimum 12
            characters) and all activity occurring under your account. Notify us
            promptly if you suspect unauthorized access.
          </li>
          <li>
            <strong>Workspace invitations:</strong> Team invitation links are
            single-use, bound to the invited email address, and expire after 7
            days. You may accept an invitation only if you are the intended
            recipient.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="google-sign-in-and-authentication"
        aria-labelledby="heading-google-sign-in-and-authentication"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            04
          </span>
          <h2 id="heading-google-sign-in-and-authentication">
            Google Sign-In and account authentication
          </h2>
        </div>
        <p>
          You may choose to register or sign in using Google Sign-In instead of
          or alongside an email and password.
        </p>
        <ul>
          <li>
            <strong>Verified Google email required:</strong> CargoNex requires
            a verified email address from Google (<code>email_verified</code>)
            to permit Google Sign-In.
          </li>
          <li>
            <strong>Scope of access:</strong> CargoNex requests only standard
            OpenID Connect identity scopes (<code>openid</code>,{" "}
            <code>email</code>, <code>profile</code>) to authenticate your
            identity and populate your basic account profile. CargoNex does not
            access Gmail, Google Drive, or other Google Workspace services.
          </li>
          <li>
            <strong>Account linking and password setup:</strong> If your
            verified Google email matches an existing CargoNex account, Google
            Sign-In will link to that account. Users who register via Google
            Sign-In may optionally set a password later via the password-reset
            flow.
          </li>
          <li>
            <strong>Third-party terms:</strong> Your use of Google Sign-In is
            also subject to Google&rsquo;s applicable Terms of Service and
            Privacy Policy.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="business-and-workspace-management"
        aria-labelledby="heading-business-and-workspace-management"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            05
          </span>
          <h2 id="heading-business-and-workspace-management">
            Business and workspace management
          </h2>
        </div>
        <p>
          CargoNex organizes customer operations into tenant-isolated
          organization workspaces. Each organization workspace is associated with
          an organization name, a unique workspace slug, and an accountable
          workspace Owner.
        </p>
        <ul>
          <li>
            <strong>Workspace onboarding:</strong> Verified users who do not yet
            belong to a workspace can create an organization workspace during
            onboarding. The creating user is assigned as the initial workspace
            Owner.
          </li>
          <li>
            <strong>Team invitations:</strong> Workspace Owners and Admins may
            invite personnel to join the workspace by email. Invitation links
            are single-use, bound to the invited email address, and expire after
            7 days.
          </li>
          <li>
            <strong>Administrative responsibility:</strong> Your organization is
            responsible for managing workspace membership, maintaining accurate
            organization details, and promptly revoking access for personnel who
            no longer work for your organization.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="user-roles-and-permissions"
        aria-labelledby="heading-user-roles-and-permissions"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            06
          </span>
          <h2 id="heading-user-roles-and-permissions">
            User roles and permissions
          </h2>
        </div>
        <p>
          Access within each CargoNex workspace is governed by assigned
          organization roles so each team member receives only the permissions
          needed for their operational responsibilities:
        </p>
        <ul>
          <li>
            <strong>Owner and Admin:</strong> Authorized to view workspace
            members, send team invitations, and manage workspace member roles
            and access.
          </li>
          <li>
            <strong>Dispatcher and Viewer:</strong> Authorized to view workspace
            member listings within their assigned organization, without
            administrative permission to invite or modify members.
          </li>
          <li>
            <strong>Driver:</strong> Scoped to driver-level workspace access and
            does not receive access to the organization member directory.
          </li>
          <li>
            <strong>Role enforcement:</strong> You must not attempt to access
            data outside your assigned organization workspace or perform actions
            beyond your assigned role.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="fleet-shipment-and-dispatch-operations"
        aria-labelledby="heading-fleet-shipment-and-dispatch-operations"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            07
          </span>
          <h2 id="heading-fleet-shipment-and-dispatch-operations">
            Fleet, vehicle, shipment, and dispatch operations
          </h2>
        </div>
        <p>
          CargoNex is designed to support fleet management, vehicle allocation,
          shipment coordination, and dispatch workflows. However, in the current
          release, operational fleet, vehicle, driver assignment, live tracking,
          and shipment dispatch modules are planned for future releases and are
          not active unless explicitly enabled in your workspace.
        </p>
        <ul>
          <li>
            <strong>Operational accountability:</strong> Where fleet, vehicle,
            or shipment dispatch modules are made available in your workspace,
            your organization remains solely responsible for vehicle
            roadworthiness, driver licensing and safety compliance, cargo
            handling, routing decisions, and regulatory filings.
          </li>
          <li>
            <strong>Software assistance only:</strong> CargoNex provides digital
            coordination tools and does not act as a motor carrier, freight
            broker, customs broker, insurer, or emergency dispatch service.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="customer-data-ownership"
        aria-labelledby="heading-customer-data-ownership"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            08
          </span>
          <h2 id="heading-customer-data-ownership">
            Company, fleet, driver, and shipment data ownership
          </h2>
        </div>
        <p>
          As between you (or your organization) and CargoNex, you retain all
          ownership rights, title, and interest in and to the business,
          company, workspace, fleet, vehicle, driver, and shipment data
          submitted to your organization workspace (&ldquo;Customer Data&rdquo;).
        </p>
        <ul>
          <li>
            <strong>Limited license to CargoNex:</strong> You grant CargoNex a
            non-exclusive, worldwide, limited license to host, store, process,
            transmit, and display Customer Data solely as necessary to provide,
            secure, and maintain the platform for your workspace.
          </li>
          <li>
            <strong>Workspace-level authority:</strong> Where an organization
            creates a workspace, the organization controls Customer Data within
            that workspace and may add, modify, restrict, or remove workspace
            members and records.
          </li>
          <li>
            <strong>Authority to submit personal data:</strong> If your
            organization uploads or invites drivers, dispatchers, or other
            personnel, you represent that you have obtained any notices or
            authorizations required by law to process their information on
            CargoNex.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="user-responsibilities-and-acceptable-use"
        aria-labelledby="heading-user-responsibilities-and-acceptable-use"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            09
          </span>
          <h2 id="heading-user-responsibilities-and-acceptable-use">
            User responsibilities and acceptable use
          </h2>
        </div>
        <p>
          You agree to use CargoNex strictly for lawful business and logistics
          coordination purposes in accordance with your assigned workspace role.
        </p>
        <ul>
          <li>
            <strong>Organization administration:</strong> Workspace Owners and
            Admins are responsible for managing member invitations, assigning
            appropriate roles (Admin, Dispatcher, Driver, Viewer), and promptly
            revoking access for personnel who leave their organization.
          </li>
          <li>
            <strong>Compliance with laws:</strong> You are solely responsible
            for ensuring your use of CargoNex complies with applicable
            transportation, labor, safety, privacy, and commercial laws in your
            operating jurisdictions.
          </li>
          <li>
            <strong>No reliance on unlaunched features:</strong> You
            acknowledge that operational dispatch, compliance, and telemetry
            modules are not active unless explicitly released and enabled in
            your workspace.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="prohibited-activities"
        aria-labelledby="heading-prohibited-activities"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            10
          </span>
          <h2 id="heading-prohibited-activities">Prohibited activities</h2>
        </div>
        <p>You agree not to, and not to permit any third party to:</p>
        <ul>
          <li>
            Attempt to bypass authentication, tenant isolation, rate limits,
            email verification, or role-based permission boundaries.
          </li>
          <li>
            Probe, scan, or test the vulnerability of CargoNex systems or
            disrupt service integrity through automated scraping, credential
            stuffing, or denial-of-service traffic.
          </li>
          <li>
            Use another person&rsquo;s credentials or invitation link, or
            impersonate any individual or organization.
          </li>
          <li>
            Upload malware, malicious payloads, or unlawful, fraudulent, or
            infringing content.
          </li>
          <li>
            Reverse engineer, decompile, or copy CargoNex software except to
            the extent expressly permitted by applicable law.
          </li>
          <li>
            Use CargoNex to coordinate illegal shipments, unlicensed transport
            where prohibited, or hazardous activity in violation of law.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="data-accuracy"
        aria-labelledby="heading-data-accuracy"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            11
          </span>
          <h2 id="heading-data-accuracy">
            Data accuracy and user responsibilities
          </h2>
        </div>
        <p>
          CargoNex is a software tool for organizing team access and operational
          workflows. You and your organization are solely responsible for the
          accuracy, completeness, legality, and verification of all account
          details, role assignments, invitation recipients, and any operational
          fleet, driver, route, or shipment records entered into the platform.
          CargoNex is not responsible for dispatch errors, missed deliveries, or
          regulatory non-compliance resulting from inaccurate or outdated user
          inputs.
        </p>
      </section>

      <section
        className="legal-section"
        id="subscription-plans-and-billing"
        aria-labelledby="heading-subscription-plans-and-billing"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            12
          </span>
          <h2 id="heading-subscription-plans-and-billing">
            Subscription plans, billing, and payments
          </h2>
        </div>
        <p>
          The current release of CargoNex provides workspace and access
          foundation features without an active in-app checkout or billing
          module. If and when paid subscription plans or commercial tiers are
          introduced:
        </p>
        <ul>
          <li>
            <strong>Pricing and plan terms:</strong> Applicable fees, billing
            cycles, seat or vehicle limits, and renewal terms will be presented
            clearly at checkout or in a separate commercial order form prior to
            charging any fee.
          </li>
          <li>
            <strong>Payment processing:</strong> Billing details, invoicing, and
            taxes will be governed by{" "}
            <Placeholder>
              [Billing &amp; Refund Policy / Payment Processor Terms]
            </Placeholder>{" "}
            once paid plans launch.
          </li>
          <li>
            <strong>Changes to fees:</strong> Any future introduction of paid
            plans or fee changes for existing accounts will include advance
            notice before taking effect.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="third-party-integrations"
        aria-labelledby="heading-third-party-integrations"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            13
          </span>
          <h2 id="heading-third-party-integrations">
            Third-party services and integrations
          </h2>
        </div>
        <p>
          CargoNex integrates with third-party services such as Google OAuth
          (for optional Google Sign-In) and transactional email delivery
          services (Resend), and relies on cloud database and hosting
          infrastructure. CargoNex does not control and is not responsible for
          the availability, policies, or practices of third-party providers
          outside our reasonable operational scope. Any future integrations
          (such as mapping, telematics, or payment providers) will be subject to
          their respective provider terms.
        </p>
      </section>

      <section
        className="legal-section"
        id="service-availability-and-maintenance"
        aria-labelledby="heading-service-availability-and-maintenance"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            14
          </span>
          <h2 id="heading-service-availability-and-maintenance">
            Service availability and maintenance
          </h2>
        </div>
        <p>
          We work to keep CargoNex reliable and accessible, but uninterrupted
          availability is not guaranteed unless separately agreed in a written
          service level agreement (SLA):
        </p>
        <ul>
          <li>
            <strong>Maintenance and updates:</strong> We may perform scheduled
            or emergency maintenance, security patches, and platform upgrades
            that temporarily affect availability.
          </li>
          <li>
            <strong>Rate limits and protection:</strong> Authentication and API
            endpoints apply automated rate limits to protect service stability
            and defend against abuse.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="intellectual-property"
        aria-labelledby="heading-intellectual-property"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            15
          </span>
          <h2 id="heading-intellectual-property">
            Intellectual property rights
          </h2>
        </div>
        <p>
          All rights, title, and interest in and to the CargoNex platform,
          including its source code, database architecture, user interface
          design, text, graphics, logos, and documentation (excluding Customer
          Data and open-source components governed by their respective
          licenses), belong to <Placeholder>[Company Legal Name]</Placeholder>{" "}
          or its licensors. Subject to your compliance with these Terms, we
          grant you a limited, revocable, non-exclusive, non-transferable right
          to access and use CargoNex for your internal business operations.
        </p>
        <p>
          If you provide suggestions or feedback regarding CargoNex, we may use
          that feedback without restriction or compensation obligation.
        </p>
      </section>

      <section
        className="legal-section"
        id="suspension-and-termination"
        aria-labelledby="heading-suspension-and-termination"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            16
          </span>
          <h2 id="heading-suspension-and-termination">
            Account suspension and termination
          </h2>
        </div>
        <ul>
          <li>
            <strong>Termination by you:</strong> You may stop using CargoNex at
            any time and request account or workspace deletion by contacting{" "}
            <Placeholder>[Support Email, e.g., support@yourdomain.com]</Placeholder>
            . Workspace Owners may also revoke member invitations or remove
            members from their organization workspace.
          </li>
          <li>
            <strong>Suspension or termination by CargoNex:</strong> We may
            suspend, restrict, or terminate your access or workspace if you
            materially breach these Terms, create a security or abuse risk, fail
            to pay applicable fees once paid plans apply, or if required by law.
          </li>
          <li>
            <strong>Effect of termination:</strong> Upon termination, your
            right to access CargoNex ends immediately and active sessions may
            be invalidated. Sections that by their nature should survive
            termination (including ownership, disclaimers, liability limits,
            indemnification, and dispute resolution) remain in effect.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="limitation-of-liability"
        aria-labelledby="heading-limitation-of-liability"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            17
          </span>
          <h2 id="heading-limitation-of-liability">Limitation of liability</h2>
        </div>
        <p>
          To the maximum extent permitted by applicable law, in no event shall{" "}
          <Placeholder>[Company Legal Name]</Placeholder>, its affiliates,
          officers, employees, or service providers be liable for any indirect,
          incidental, special, consequential, exemplary, or punitive damages, or
          any loss of profits, revenue, data, freight, or business goodwill
          arising out of or related to your use of or inability to use CargoNex.
        </p>
        <p>
          To the maximum extent permitted by applicable law, the total aggregate
          liability of <Placeholder>[Company Legal Name]</Placeholder> for all
          claims arising out of or relating to these Terms or the platform shall
          not exceed{" "}
          <Placeholder>
            [Liability Cap, e.g., the total fees paid by you to CargoNex in the
            12 months preceding the claim, or USD $100 if no fees have been
            paid]
          </Placeholder>
          . Nothing in these Terms limits liability that cannot legally be
          limited under applicable law.
        </p>
      </section>

      <section
        className="legal-section"
        id="disclaimer-of-warranties"
        aria-labelledby="heading-disclaimer-of-warranties"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            18
          </span>
          <h2 id="heading-disclaimer-of-warranties">
            Disclaimer of warranties
          </h2>
        </div>
        <p>
          CargoNex is provided on an &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo; basis. To the fullest extent permitted by applicable
          law, <Placeholder>[Company Legal Name]</Placeholder> disclaims all
          warranties of any kind, whether express, implied, or statutory,
          including implied warranties of merchantability, fitness for a
          particular purpose, title, and non-infringement. We do not warrant
          that CargoNex will be error-free, uninterrupted, or compatible with
          every third-party system or future operational workflow.
        </p>
      </section>

      <section
        className="legal-section"
        id="indemnification"
        aria-labelledby="heading-indemnification"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            19
          </span>
          <h2 id="heading-indemnification">Indemnification</h2>
        </div>
        <p>
          To the extent permitted by applicable law, you and your organization
          agree to defend, indemnify, and hold harmless{" "}
          <Placeholder>[Company Legal Name]</Placeholder>, its affiliates,
          officers, employees, and service providers from and against any
          third-party claims, damages, liabilities, losses, and reasonable legal
          costs arising out of or relating to: (a) your or your workspace
          members&rsquo; misuse of CargoNex or breach of these Terms; (b)
          Customer Data submitted to your workspace, including any claim that
          Customer Data infringes third-party rights or violates privacy or
          employment laws; or (c) your organization&rsquo;s transportation,
          fleet, vehicle, driver, or shipment operations.
        </p>
      </section>

      <section
        className="legal-section"
        id="changes-to-these-terms"
        aria-labelledby="heading-changes-to-these-terms"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            20
          </span>
          <h2 id="heading-changes-to-these-terms">Changes to these terms</h2>
        </div>
        <p>
          We may revise these Terms from time to time to reflect new CargoNex
          capabilities, legal requirements, or operational changes. The updated
          version will be posted at <code>/terms-and-conditions</code> with a
          revised &ldquo;Last updated&rdquo; date. For material changes, we will
          provide reasonable advance notice in the application or by email where
          required. Continued use of CargoNex after updated Terms take effect
          constitutes acceptance of the revised Terms.
        </p>
      </section>

      <section
        className="legal-section"
        id="governing-law-and-disputes"
        aria-labelledby="heading-governing-law-and-disputes"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            21
          </span>
          <h2 id="heading-governing-law-and-disputes">
            Governing law and dispute resolution
          </h2>
        </div>
        <p>
          These Terms and any dispute or claim arising out of or relating to
          CargoNex shall be governed by and construed in accordance with the
          laws of{" "}
          <Placeholder>[Governing State / Country Jurisdiction]</Placeholder>,
          without regard to conflict-of-law principles.
        </p>
        <p>
          Before initiating formal legal proceedings, the parties agree to make
          a good-faith effort to resolve any dispute informally by contacting{" "}
          <Placeholder>[Legal Contact Email, e.g., legal@yourdomain.com]</Placeholder>{" "}
          for at least{" "}
          <Placeholder>[Informal Resolution Period, e.g., 30 days]</Placeholder>.
          Any unresolved dispute shall be brought exclusively in the courts
          located in{" "}
          <Placeholder>[Venue City, State / Country]</Placeholder>, unless
          mandatory local law requires otherwise.
        </p>
      </section>

      <section
        className="legal-section"
        id="contact-information"
        aria-labelledby="heading-contact-information"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            22
          </span>
          <h2 id="heading-contact-information">Contact information</h2>
        </div>
        <p>
          If you have questions regarding these Terms &amp; Conditions, please
          contact us:
        </p>
        <dl className="legal-contact-list">
          <div>
            <dt>Platform</dt>
            <dd>CargoNex</dd>
          </div>
          <div>
            <dt>Website</dt>
            <dd>
              <a
                className="legal-inline-link"
                href="https://cargonex.muzamal.site"
              >
                https://cargonex.muzamal.site
              </a>
            </dd>
          </div>
          <div>
            <dt>Legal entity</dt>
            <dd>
              <Placeholder>[Company Legal Name]</Placeholder>
            </dd>
          </div>
          <div>
            <dt>Legal email</dt>
            <dd>
              <Placeholder>[Legal Contact Email, e.g., legal@yourdomain.com]</Placeholder>
            </dd>
          </div>
          <div>
            <dt>Support email</dt>
            <dd>
              <Placeholder>[Support Email, e.g., support@yourdomain.com]</Placeholder>
            </dd>
          </div>
          <div>
            <dt>Mailing address</dt>
            <dd>
              <Placeholder>[Registered Business Address]</Placeholder>
            </dd>
          </div>
        </dl>
      </section>
    </LegalDocument>
  );
}
