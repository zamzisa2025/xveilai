import { CardHeader, CardTitle } from '@/components/ui/card';

export default function PrivacyPolicyPage() {
  return (
    // The parent Card and CardContent are now in the layout.tsx file for this route group.
    // This keeps the page content clean and focused.
    <div className="prose prose-sm dark:prose-invert max-w-none">
        <CardHeader className="px-0 pt-0 pb-4">
          <CardTitle className="text-3xl font-bold text-primary font-dmSans">Xveilai Privacy Policy</CardTitle>
        </CardHeader>
        
          <p>Last updated: 15 July 2025</p>

          <h2>1. Introduction</h2>
          <p>
            This Privacy Policy applies to Xveilai (“we,” “us,” or “our”), a marketing platform operated by Amanda Harrison. We are committed to protecting your privacy and complying with South Africa’s Protection of Personal Information Act (POPIA).
          </p>

          <h2>2. Information Officer</h2>
          <p>
            Our appointed Information Officer is Amanda Harrison.
            <br />
            Contact: contact@xveilai.com
            <br />
            She is responsible for compliance with POPIA and for handling all information requests and complaints.
          </p>

          <h2>3. What Personal Information We Collect</h2>
          <p>
            We collect and process the following types of personal information, as defined by POPIA:
          </p>
          <ul>
            <li><strong>Identification and Contact Data:</strong> Full name, email address.</li>
            <li><strong>Social Media Data (when you connect your account):</strong> When you connect your Facebook account, we access your public profile, user ID, managed Facebook pages and ad accounts, posts you create, analytics and engagement data, and related metadata such as comments and page statistics—as permitted by Facebook’s API and your explicit authorization.</li>
            <li><strong>Facebook Login data:</strong> We use your Facebook account only with your consent to provide core Xveilai features.</li>
            <li><strong>Usage Data:</strong> IP address, device information, browser type, and in-app actions.</li>
            <li><strong>Communication Data:</strong> Queries or feedback sent to us.</li>
          </ul>
          <p>
            We collect personal information directly from you when you provide it to us, and from third-party platforms like Facebook when you explicitly authorize us to connect to your account.
          </p>

          <h2>4. Lawful Basis and Purpose of Processing</h2>
          <p>
            We process your information for the following lawful purposes:
          </p>
          <ul>
            <li>To provide our marketing and analytics services, including posting on your behalf to Facebook and retrieving analytics from your Facebook account and connected Pages.</li>
            <li>To create and manage your Xveilai account, including logging in with Facebook.</li>
            <li>To communicate service updates, support, and respond to your requests.</li>
            <li>To improve our services and maintain operational security.</li>
            <li>For legal and compliance purposes, including responding to requests from government or regulatory authorities.</li>
            <li>Direct marketing, with your consent (you may opt out at any time).</li>
          </ul>
          <p>
            We will request your explicit consent before processing your information unless another lawful ground applies (such as performance of a contract, legal obligation, vital interest, or legitimate interest).
          </p>

          <h2>5. Limitation, Minimality, and Fairness</h2>
          <p>
            We only collect and process data adequate, relevant, and not excessive for the purposes set out above. Data will not be further processed in a manner incompatible with original purposes.
          </p>

          <h2>6. Collection from Data Subject</h2>
          <p>
            Personal information is collected from you directly, or from third parties you authorize, when you:
          </p>
          <ul>
            <li>Sign up for Xveilai</li>
            <li>Connect your Facebook account via Facebook Login</li>
            <li>Engage with the app</li>
          </ul>

          <h2>7. Notification to Data Subjects</h2>
          <p>
            Before or at the time of collection, we inform you about:
          </p>
          <ul>
            <li>The type of information collected</li>
            <li>The purpose for collection and processing (including how we use your Facebook data for analytics and posting)</li>
            <li>Whether providing information is voluntary or mandatory</li>
            <li>The consequences of failure to provide the information (e.g., inability to use Facebook features)</li>
            <li>Your rights under POPIA</li>
            <li>Our contact information</li>
          </ul>

          <h2>8. Information Quality</h2>
          <p>
            We take reasonable steps to ensure the personal information we collect and process is complete, accurate, and up to date. Please contact us if you need your information corrected or updated.
          </p>

          <h2>9. Processing Limitation and Consent</h2>
          <ul>
            <li>We do not process personal information without your knowledge or consent, unless legally entitled/obligated.</li>
            <li>We require your explicit consent to access your Facebook information and will only process data you allow via Facebook's permissions interface.</li>
            <li>You may withdraw consent or disconnect your Facebook account at any time. Withdrawing consent or disconnecting Facebook will stop future data collection and disable relevant Xveilai features.</li>
            <li>You may object to us processing your data, subject to legal limitations.</li>
          </ul>

          <h2>10. Security Safeguards</h2>
          <p>
            We implement appropriate, reasonable technical and organizational measures to protect your personal information—including Facebook data—from loss, misuse, unauthorized access, alteration, destruction, or disclosure.
          </p>
          <p>
            Our app is hosted on Firebase (Google), and we require our service providers to follow equivalent security standards.
          </p>
          <p>
            If a data breach occurs that may compromise your rights, we will promptly notify you and the Information Regulator as required by law.
          </p>

          <h2>11. Data Sharing, Operators, and International Transfers</h2>
          <p>
            We do not sell your personal information, including Facebook data.
          </p>
          <p>
            We share your data with our trusted service providers (“operators”) only for purposes directly related to service delivery. These include:
          </p>
          <ul>
            <li>Hosting & Backend Services: Firebase (Google)</li>
            <li>Communication & Support: Microsoft 365</li>
            <li>Analytics: Google Analytics</li>
          </ul>
          <p>
            We require all operators to comply with POPIA’s security and privacy requirements.
          </p>
          <p>
            Your personal information may be processed in countries outside of South Africa by our service providers. When we transfer your data internationally, we ensure a lawful basis for the transfer and that your information is protected by implementing appropriate safeguards, such as Standard Contractual Clauses (SCCs) or by transferring to countries with adequate data protection laws.
          </p>

          <h2>12. Retention and Restriction of Records</h2>
          <p>
            We retain your personal information for as long as your account is active or as needed to provide you with our services.
          </p>
          <p>
            Upon your request to delete your account, disconnect Facebook, or withdraw consent, we will permanently delete or de-identify your information within a reasonable timeframe (e.g., 90 days), unless we are required by law to retain it for a longer period (for example, for financial record-keeping or to resolve legal disputes).
          </p>

          <h2>13. Data Subject Rights</h2>
          <p>
            As a user, you have the following POPIA rights:
          </p>
          <ul>
            <li>The right to access your personal data, including data retrieved from Facebook and receive a copy</li>
            <li>The right to request correction, updating, or deletion of your data (including Facebook data)</li>
            <li>The right to object to or restrict processing</li>
            <li>The right to lodge a complaint with the Information Regulator</li>
          </ul>
          <p>
            To exercise these rights, email contact@xveilai.com and provide proof of identity if required.
          </p>

          <h2>14. Children’s Information</h2>
          <p>
            We do not intentionally collect personal information from children under 18. If you believe a child has provided us with personal information, please contact us for prompt removal.
          </p>

          <h2>15. Automated Decision-Making</h2>
          <p>
            We do not engage in automated decision-making or profiling that significantly affects users, unless explicitly disclosed and consented to.
          </p>

          <h2>16. Use of Facebook APIs and Compliance</h2>
          <p>
            We use Facebook Login and Facebook’s APIs solely for the following purposes:
          </p>
          <ul>
            <li>To authenticate you securely via Facebook Login</li>
            <li>To retrieve analytics and performance data from your Facebook Pages and accounts that you authorize</li>
            <li>To allow you to post, schedule, or manage content on Facebook through Xveilai</li>
          </ul>
          <p>
            We do not access, store, or use your Facebook data except as permitted by you via Facebook’s permission interface and in accordance with Facebook policies. You can review and modify the data permissions you have granted Xveilai at any time through your Facebook account settings.
          </p>

          <h2>17. Changes to this Privacy Policy</h2>
          <p>
            We may update this policy as necessary. Changes will be published on this page, and, where appropriate, provided to users via email or in-app notification.
          </p>

          <h2>18. Contact & Complaints</h2>
          <p>
            For questions, data access, or complaints regarding your information and this policy, please contact:
            <br />
            Information Officer: Amanda Harrison
            <br />
            Email: contact@xveilai.com
            <br />
            You may also contact the South African Information Regulator at https://www.justice.gov.za/inforeg/
          </p>
    </div>
  );
}
