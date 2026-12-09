import Link from "next/link";
import { LegalDocument } from "@/components/legal/LegalDocument";

export const metadata = {
  title: {
    absolute: "Privacy Policy · CargoNex",
  },
  description:
    "How CargoNex collects, uses, stores, and protects account, workspace, operational, and Google Sign-In information.",
  alternates: {
    canonical: "/privacy-policy",
  },
  openGraph: {
    type: "website",
    url: "/privacy-policy",
    title: "Privacy Policy · CargoNex",
    description:
      "How CargoNex collects, uses, stores, and protects account, workspace, operational, and Google Sign-In information.",
    siteName: "CargoNex",
  },
  twitter: {
    card: "summary",
    title: "Privacy Policy · CargoNex",
    description:
      "How CargoNex collects, uses, stores, and protects account, workspace, operational, and Google Sign-In information.",
  },
};

const sections = [
  {
    id: "introduction-and-scope",
    title: "Introduction and scope",
    shortTitle: "Introduction",
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    shortTitle: "Data collected",
  },
  {
    id: "how-we-collect-information",
    title: "How we collect information",
    shortTitle: "Collection methods",
  },
  {
    id: "google-sign-in-and-third-party-auth",
    title: "Google Sign-In and third-party authentication",
    shortTitle: "Google Sign-In",
  },
  {
    id: "how-we-use-collected-information",
    title: "How we use collected information",
    shortTitle: "How we use data",
  },
  {
    id: "data-storage-and-security",
    title: "Data storage and security",
    shortTitle: "Storage & security",
  },
  {
    id: "data-sharing-and-third-party-services",
    title: "Data sharing and third-party services",
    shortTitle: "Third parties",
  },
  {
    id: "cookies-and-session-management",
    title: "Cookies and session management",
    shortTitle: "Cookies & sessions",
  },
  {
    id: "data-retention-and-deletion",
    title: "Data retention and deletion",
    shortTitle: "Retention",
  },
  {
    id: "user-privacy-rights",
    title: "User privacy rights",
    shortTitle: "Privacy rights",
  },
  {
    id: "international-data-transfers",
    title: "International data transfers",
    shortTitle: "Data transfers",
  },
  {
    id: "childrens-privacy",
    title: "Children's privacy",
    shortTitle: "Children",
  },
  {
    id: "changes-to-this-privacy-policy",
    title: "Changes to this Privacy Policy",
    shortTitle: "Policy changes",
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

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      description="This Privacy Policy explains how CargoNex collects, uses, stores, and shares information when you visit our website, authenticate with email and password or Google Sign-In, and manage an organization workspace."
      lastUpdated="December 9, 2026"
      effectiveDate="December 2, 2026"
      sections={sections}
    >
      <div className="legal-notice-banner" role="note">
        <strong>Platform status and operator configuration notice</strong>
        <p>
          CargoNex currently provides account authentication, organization
          workspaces, role-based access, and team invitations. Operational
          fleet, vehicle, driver, shipment, and live tracking modules are
          planned for future releases. Bracketed items such as{" "}
          <Placeholder>[Company Legal Name]</Placeholder> mark legal entity
          details to be finalized by the platform operator prior to production
          review.
        </p>
      </div>

      <section
        className="legal-section"
        id="introduction-and-scope"
        aria-labelledby="heading-introduction-and-scope"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            01
          </span>
          <h2 id="heading-introduction-and-scope">Introduction and scope</h2>
        </div>
        <p>
          CargoNex (&ldquo;CargoNex,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo;
          or &ldquo;our&rdquo;), operated by{" "}
          <Placeholder>[Company Legal Name]</Placeholder> (also presented in
          parts of the application interface as Fleet Operations) at{" "}
          <a
            className="legal-inline-link"
            href="https://cargonex.muzamal.site"
          >
            https://cargonex.muzamal.site
          </a>
          , provides a cloud-based logistics and fleet dispatch workspace
          platform.
        </p>
        <p>
          This Privacy Policy applies to personal and operational information
          processed when you visit our public pages, create or access an
          account, authenticate using email and password or Google Sign-In,
          create or join an organization workspace, send or accept team
          invitations, or use any future fleet and dispatch modules made
          available within CargoNex.
        </p>
        <p>
          When an organization creates a workspace on CargoNex, the
          organization&rsquo;s authorized administrators (such as workspace
          Owners and Admins) control membership, role assignments, and business
          records within that workspace. Please also review our{" "}
          <Link className="legal-inline-link" href="/terms-and-conditions">
            Terms &amp; Conditions
          </Link>{" "}
          for the rules governing use of the platform.
        </p>
      </section>

      <section
        className="legal-section"
        id="information-we-collect"
        aria-labelledby="heading-information-we-collect"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            02
          </span>
          <h2 id="heading-information-we-collect">Information we collect</h2>
        </div>
        <p>
          The information we collect depends on how you interact with CargoNex
          and which features are active in your workspace:
        </p>

        <h3>Personal information</h3>
        <ul>
          <li>
            <strong>Identity and contact details:</strong> Your full name,
            email address, and optional profile image URL (for example, when
            provided through Google Sign-In).
          </li>
          <li>
            <strong>Phone number:</strong> CargoNex does not require or collect
            a phone number during standard account signup or Google Sign-In in
            the current release. If you provide a phone number in support
            requests or in future driver, contact, or dispatch profile fields,
            we collect and store it for those operational or support purposes.
          </li>
        </ul>

        <h3>Account and authentication information</h3>
        <ul>
          <li>
            <strong>Credentials and verification records:</strong> For
            email/password accounts, we store a cryptographic password hash
            (generated with bcrypt) rather than your plaintext password, along
            with your email verification timestamp and hashed, single-use
            verification or password-reset tokens.
          </li>
          <li>
            <strong>Linked authentication records:</strong> When you sign in
            with Google, we store the link between your CargoNex user account
            and your Google account identifier (<code>sub</code>).
          </li>
          <li>
            <strong>Session and authorization metadata:</strong> Platform role,
            workspace membership role (Owner, Admin, Dispatcher, Driver, or
            Viewer), and session revocation version counters.
          </li>
        </ul>

        <h3>Business and company information</h3>
        <ul>
          <li>
            <strong>Organization workspace details:</strong> Organization name,
            unique workspace slug, workspace owner record, membership join
            timestamps, and role assignments.
          </li>
          <li>
            <strong>Team invitation records:</strong> Invited email address,
            assigned workspace role, invitation status (pending, sent, accepted,
            revoked, or failed), expiration timestamp, and the identity of the
            inviting and accepting users.
          </li>
        </ul>

        <h3>Fleet, vehicle, driver, and shipment information</h3>
        <ul>
          <li>
            <strong>Planned operational records:</strong> Fleet, vehicle,
            driver, dispatch schedule, and shipment management modules are
            planned for future CargoNex releases and are not live in the
            current release.
          </li>
          <li>
            <strong>Scope when enabled:</strong> Where your organization uses
            operational dispatch modules once released, CargoNex will collect
            and store the vehicle identifiers, maintenance or availability
            records, driver assignments, shipment manifests, pickup/drop-off
            stops, and delivery status updates submitted by authorized
            workspace users.
          </li>
        </ul>

        <h3>Location and operational data, where applicable</h3>
        <ul>
          <li>
            <strong>No background GPS tracking in current release:</strong> The
            current release does not collect continuous GPS coordinates or
            device location telemetry.
          </li>
          <li>
            <strong>Future or integration-based operational data:</strong> Where
            route visibility, stop check-ins, or connected telematics modules
            are enabled in future releases, CargoNex will process route stops,
            shipment timestamps, and vehicle or driver location updates strictly
            as configured by your organization workspace.
          </li>
        </ul>

        <h3>Technical information</h3>
        <ul>
          <li>
            <strong>Security and rate-limiting metadata:</strong> IP addresses
            received from trusted proxy headers (<code>X-Real-IP</code> or{" "}
            <code>X-Forwarded-For</code>) are transformed into keyed HMAC-SHA256
            hashes alongside hashed account identifiers to enforce login,
            signup, email-verification, and password-reset rate limits.
          </li>
          <li>
            <strong>Logs and browser/device information:</strong> Standard HTTP
            request metadata (such as browser type, operating system, referring
            path, and timestamps) processed by web server and hosting
            infrastructure, plus workspace audit logs recording administrative
            and membership actions.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="how-we-collect-information"
        aria-labelledby="heading-how-we-collect-information"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            03
          </span>
          <h2 id="heading-how-we-collect-information">
            How we collect information
          </h2>
        </div>
        <p>CargoNex collects information through four primary channels:</p>
        <ul>
          <li>
            <strong>Directly from you:</strong> When you register with email and
            password, complete onboarding, create an organization workspace,
            reset your password, or contact us for support.
          </li>
          <li>
            <strong>From your organization&rsquo;s administrators:</strong> When
            a workspace Owner or Admin invites you by email, assigns your
            workspace role, or enters business and operational data into a
            shared workspace.
          </li>
          <li>
            <strong>Through Google Sign-In:</strong> When you choose to
            authenticate using Google OAuth, Google sends us the basic profile
            fields permitted under the standard OpenID Connect identity scopes.
          </li>
          <li>
            <strong>Automatically through platform operation:</strong> When you
            interact with our routes and authentication endpoints, we process
            session tokens, audit log events, and hashed rate-limiting keys
            necessary for security and service integrity.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="google-sign-in-and-third-party-auth"
        aria-labelledby="heading-google-sign-in-and-third-party-auth"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            04
          </span>
          <h2 id="heading-google-sign-in-and-third-party-auth">
            Google Sign-In and third-party authentication
          </h2>
        </div>
        <p>
          CargoNex offers optional authentication via Google Sign-In alongside
          email and password authentication. We design our Google OAuth
          integration to request only the minimum identity information required
          to sign you in safely.
        </p>

        <h3>Google OAuth scopes and data accessed</h3>
        <p>
          CargoNex uses the standard OpenID Connect sign-in scopes (
          <code>openid</code>, <code>email</code>, and <code>profile</code>).
          CargoNex does <strong>not</strong> request access to Gmail, Google
          Drive, Google Calendar, Google Contacts, Google Maps personal history,
          or any other Google Workspace or restricted Google APIs.
        </p>

        <div className="legal-table-wrap">
          <table className="legal-table">
            <thead>
              <tr>
                <th scope="col">Google field</th>
                <th scope="col">Why CargoNex requests it</th>
                <th scope="col">How it is stored and used</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>sub</code> (Google account ID)
                </td>
                <td>
                  Uniquely identify your Google account across sign-in sessions.
                </td>
                <td>
                  Stored in our <code>accounts</code> database table linked to
                  your CargoNex user record.
                </td>
              </tr>
              <tr>
                <td>
                  <code>email</code> and <code>email_verified</code>
                </td>
                <td>
                  Create or match your CargoNex user account, prevent unverified
                  email hijacking, and deliver workspace invitations.
                </td>
                <td>
                  Sign-in is permitted only when <code>email_verified</code> is{" "}
                  <code>true</code>. Stored on your user profile in PostgreSQL.
                </td>
              </tr>
              <tr>
                <td>
                  <code>name</code>
                </td>
                <td>
                  Display your name to teammates in your workspace directory and
                  invitation records.
                </td>
                <td>
                  Stored on your CargoNex user profile; never sold or shared for
                  advertising.
                </td>
              </tr>
              <tr>
                <td>
                  <code>picture</code>
                </td>
                <td>
                  Store an optional profile avatar URL associated with your
                  account.
                </td>
                <td>Stored as a URL string on your user profile record.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>OAuth token handling and account linking</h3>
        <ul>
          <li>
            <strong>No long-lived Google API tokens retained:</strong> When
            linking your Google account, CargoNex explicitly discards OAuth{" "}
            <code>access_token</code>, <code>refresh_token</code>,{" "}
            <code>id_token</code>, and <code>expires_at</code> values (storing{" "}
            <code>null</code> in those database columns). CargoNex does not
            query Google APIs in the background or act on your Google account
            outside the sign-in flow.
          </li>
          <li>
            <strong>Verified email matching:</strong> If an existing CargoNex
            account shares your verified Google email address, CargoNex links
            the Google login to that account and marks the email address as
            verified.
          </li>
          <li>
            <strong>No third-party sale or ad use:</strong> Information obtained
            from Google Sign-In is used exclusively for authentication,
            account provisioning, workspace access control, and security. It is
            not sold, rented, or used for advertising, profiling, or credit
            decisions.
          </li>
          <li>
            <strong>Revoking Google access:</strong> You can revoke
            CargoNex&rsquo;s sign-in connection at any time from your Google
            Account security permissions page, and you may also request a
            password reset at <code>/forgot-password</code> or contact us to
            delete your CargoNex account.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="how-we-use-collected-information"
        aria-labelledby="heading-how-we-use-collected-information"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            05
          </span>
          <h2 id="heading-how-we-use-collected-information">
            How we use collected information
          </h2>
        </div>
        <p>We use collected information strictly to operate and protect CargoNex:</p>
        <ul>
          <li>
            <strong>Authentication and session management:</strong> Verify your
            identity, issue and validate encrypted JWT sessions, and enforce
            email verification and password resets.
          </li>
          <li>
            <strong>Workspace and role administration:</strong> Create
            organization workspaces, enforce tenant-scoped permissions across
            Owner, Admin, Dispatcher, Driver, and Viewer roles, and process
            single-use team invitations.
          </li>
          <li>
            <strong>Transactional communications:</strong> Send essential
            account emails, including email verification links, password reset
            links, and workspace invitation emails.
          </li>
          <li>
            <strong>Abuse prevention and auditing:</strong> Rate-limit repeated
            authentication attempts, record workspace audit log events, and
            investigate unauthorized access or policy violations.
          </li>
          <li>
            <strong>Future dispatch and operational workflows:</strong> If and
            when operational modules are enabled in your workspace, support
            shipment scheduling, vehicle/driver coordination, and reporting
            requested by your organization.
          </li>
          <li>
            <strong>Legal compliance:</strong> Meet applicable legal
            obligations and enforce our Terms &amp; Conditions.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="data-storage-and-security"
        aria-labelledby="heading-data-storage-and-security"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            06
          </span>
          <h2 id="heading-data-storage-and-security">
            Data storage and security
          </h2>
        </div>
        <p>
          CargoNex stores application data in a PostgreSQL database managed
          through Prisma ORM and hosted on{" "}
          <Placeholder>[Database / Cloud Infrastructure Provider]</Placeholder>.
          We apply technical and organizational safeguards appropriate to the
          current platform architecture:
        </p>
        <ul>
          <li>
            <strong>Password and token protection:</strong> User passwords are
            hashed using <code>bcryptjs</code> (cost factor 12). Email
            verification tokens, password reset tokens, and team invitation
            tokens are stored only as SHA-256 hashes, not in plaintext.
          </li>
          <li>
            <strong>Rate-limit hashing:</strong> Client IP addresses and account
            identifiers used for brute-force throttling are stored as keyed
            HMAC-SHA256 digests with automatic expiration windows.
          </li>
          <li>
            <strong>Transport and cookie security:</strong> Production sessions
            use HTTPS-only secure cookies, same-origin checks on auth API
            mutations, and role-checked server queries scoped to organization
            membership.
          </li>
          <li>
            <strong>Honest security limitation:</strong> While we apply
            reasonable safeguards to protect data in transit and at rest, no
            electronic transmission or storage system is completely immune to
            security incidents, and CargoNex does not represent third-party
            security certifications unless explicitly published.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="data-sharing-and-third-party-services"
        aria-labelledby="heading-data-sharing-and-third-party-services"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            07
          </span>
          <h2 id="heading-data-sharing-and-third-party-services">
            Data sharing and third-party services
          </h2>
        </div>
        <p>
          CargoNex does <strong>not</strong> sell your personal information or
          Google user data. We share information only in the following
          circumstances:
        </p>
        <ul>
          <li>
            <strong>Within your organization workspace:</strong> Your name,
            email address, workspace role, and membership status are visible to
            authorized members of your organization (such as Owners, Admins,
            Dispatchers, and Viewers) according to role permissions. Drivers do
            not receive access to the workspace member directory.
          </li>
          <li>
            <strong>Infrastructure and service providers:</strong>
            <ul>
              <li>
                <strong>Resend:</strong> Used to deliver transactional account
                verification, password reset, and workspace invitation emails.
                Only the recipient email address and email message content
                needed for delivery are transmitted.
              </li>
              <li>
                <strong>Google LLC:</strong> Interacted with solely when you
                select Google Sign-In to complete OAuth 2.0 authentication.
              </li>
              <li>
                <strong>Hosting and database providers:</strong>{" "}
                <Placeholder>
                  [Cloud Hosting Provider &amp; PostgreSQL Provider]
                </Placeholder>{" "}
                process and store application data on our behalf under
                applicable confidentiality and data-processing obligations.
              </li>
            </ul>
          </li>
          <li>
            <strong>Legal and safety disclosures:</strong> When required by
            valid legal process, law enforcement request, or to protect the
            rights, property, or safety of CargoNex, our users, or the public.
          </li>
          <li>
            <strong>Business transfers:</strong> In connection with a merger,
            acquisition, financing, or asset sale, subject to continued
            protection of personal information under a policy at least as
            protective as this one.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="cookies-and-session-management"
        aria-labelledby="heading-cookies-and-session-management"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            08
          </span>
          <h2 id="heading-cookies-and-session-management">
            Cookies and session management
          </h2>
        </div>
        <p>
          CargoNex uses strictly necessary cookies managed by NextAuth.js to
          maintain authenticated sessions and protect against cross-site request
          forgery (CSRF):
        </p>
        <ul>
          <li>
            <strong>Session cookie:</strong> Stores an encrypted/signed JSON Web
            Token (JWT) representing your authenticated session for up to 30
            days unless you sign out or your session is invalidated via account
            version rotation.
          </li>
          <li>
            <strong>CSRF and OAuth state cookies:</strong> Short-lived cookies
            used to validate form submissions and secure the Google OAuth
            redirect flow.
          </li>
          <li>
            <strong>Secure cookie flags:</strong> In production environments,
            CargoNex enables secure cookies so session cookies are transmitted
            only over encrypted HTTPS connections.
          </li>
          <li>
            <strong>No advertising cookies:</strong> CargoNex does not use
            third-party advertising cookies, behavioral ad trackers, or
            cross-site marketing pixels.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="data-retention-and-deletion"
        aria-labelledby="heading-data-retention-and-deletion"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            09
          </span>
          <h2 id="heading-data-retention-and-deletion">
            Data retention and deletion
          </h2>
        </div>
        <p>
          We retain personal and workspace data only for as long as necessary to
          provide the platform, fulfill contractual or administrative
          obligations, and satisfy legal requirements:
        </p>
        <ul>
          <li>
            <strong>Account and workspace data:</strong> Retained while your
            CargoNex account or organization workspace remains active.
          </li>
          <li>
            <strong>Authentication tokens and rate limits:</strong> Email
            verification tokens expire after 24 hours; password reset tokens
            expire after 1 hour; team invitation links expire after 7 days; and
            rate-limit records expire automatically after their configured window
            (15 to 60 minutes) and are purged during subsequent checks.
          </li>
          <li>
            <strong>Audit logs:</strong> Workspace audit logs are retained to
            support accountability and security investigations for{" "}
            <Placeholder>[Audit Log Retention Period, e.g., 12 months]</Placeholder>
            .
          </li>
          <li>
            <strong>Deletion requests:</strong> Upon receiving a verified
            account deletion request, we delete or anonymize personal account
            data within{" "}
            <Placeholder>
              [Deletion Timeline, e.g., 30 days]
            </Placeholder>
            , except where retention is required by law or where organizational
            records must be preserved in de-identified or workspace-controlled
            form. Note that workspace Owners may need to transfer workspace
            ownership before an Owner account can be removed.
          </li>
        </ul>
      </section>

      <section
        className="legal-section"
        id="user-privacy-rights"
        aria-labelledby="heading-user-privacy-rights"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            10
          </span>
          <h2 id="heading-user-privacy-rights">User privacy rights</h2>
        </div>
        <p>
          Depending on your location and applicable privacy laws (such as the
          GDPR, UK GDPR, CCPA/CPRA, or similar regulations), you may have the
          following rights regarding your personal information:
        </p>
        <ul>
          <li>
            <strong>Access and portability:</strong> Request confirmation of
            whether we process your personal data and obtain a copy of your
            account data.
          </li>
          <li>
            <strong>Correction:</strong> Request correction of inaccurate or
            incomplete profile or contact details.
          </li>
          <li>
            <strong>Deletion:</strong> Request deletion of your personal account
            information, subject to workspace ownership and legal retention
            obligations.
          </li>
          <li>
            <strong>Restriction and objection:</strong> Object to or request
            restriction of certain processing activities where permitted by law.
          </li>
          <li>
            <strong>Withdraw consent / disconnect Google Sign-In:</strong>{" "}
            Disconnect CargoNex from your Google Account at any time without
            affecting prior lawful processing.
          </li>
        </ul>
        <p>
          To exercise any of these rights, contact us using the details in{" "}
          <a className="legal-inline-link" href="#contact-information">
            Section 14 (Contact information)
          </a>
          . We will verify your identity and respond within{" "}
          <Placeholder>
            [Response Timeframe, e.g., 30 days]
          </Placeholder>
          . If your data is controlled by an organization workspace, we may
          direct your request to your organization&rsquo;s workspace Owner or
          Admin as appropriate.
        </p>
      </section>

      <section
        className="legal-section"
        id="international-data-transfers"
        aria-labelledby="heading-international-data-transfers"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            11
          </span>
          <h2 id="heading-international-data-transfers">
            International data transfers
          </h2>
        </div>
        <p>
          CargoNex is hosted and operated primarily in{" "}
          <Placeholder>
            [Primary Hosting Country / Region, e.g., the United States]
          </Placeholder>
          . If you access CargoNex from outside that region, your information
          may be transferred to and processed in countries where CargoNex or its
          service providers (including cloud database hosting and Resend email
          infrastructure) maintain servers.
        </p>
        <p>
          Where required by applicable data protection law,{" "}
          <Placeholder>[Company Legal Name]</Placeholder> relies on recognized
          transfer mechanisms such as Standard Contractual Clauses or equivalent
          safeguards for cross-border transfers.
        </p>
      </section>

      <section
        className="legal-section"
        id="childrens-privacy"
        aria-labelledby="heading-childrens-privacy"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            12
          </span>
          <h2 id="heading-childrens-privacy">Children&rsquo;s privacy</h2>
        </div>
        <p>
          CargoNex is a business-to-business logistics and fleet operations
          platform intended for adult professionals and authorized company
          personnel. CargoNex is not directed to individuals under the age of{" "}
          <Placeholder>[Minimum Age, e.g., 16 or 18]</Placeholder>, and we do
          not knowingly collect personal information from children. If you
          believe a minor has provided personal information through CargoNex,
          please contact us so we can investigate and delete the account.
        </p>
      </section>

      <section
        className="legal-section"
        id="changes-to-this-privacy-policy"
        aria-labelledby="heading-changes-to-this-privacy-policy"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            13
          </span>
          <h2 id="heading-changes-to-this-privacy-policy">
            Changes to this Privacy Policy
          </h2>
        </div>
        <p>
          We may update this Privacy Policy from time to time to reflect new
          CargoNex modules (such as fleet, dispatch, tracking, or billing
          capabilities), changes in service providers, or legal updates. When we
          make updates, we revise the &ldquo;Last updated&rdquo; date at the top
          of this page. For material changes affecting how we process your
          personal information or Google account data, we will provide notice via
          our platform interface or email prior to the changes taking effect
          where required by law.
        </p>
      </section>

      <section
        className="legal-section"
        id="contact-information"
        aria-labelledby="heading-contact-information"
      >
        <div className="legal-section__header">
          <span className="legal-section__number" aria-hidden="true">
            14
          </span>
          <h2 id="heading-contact-information">Contact information</h2>
        </div>
        <p>
          If you have questions about this Privacy Policy, our Google Sign-In
          practices, or how to exercise your privacy rights, please contact us:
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
            <dt>Privacy email</dt>
            <dd>
              <Placeholder>[Privacy Contact Email, e.g., privacy@yourdomain.com]</Placeholder>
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
