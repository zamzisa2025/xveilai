
import { CardHeader, CardTitle } from '@/components/ui/card';

export default function PrivacyPolicyPage() {
  return (
    // The parent Card and CardContent are now in the layout.tsx file for this route group.
    // This keeps the page content clean and focused.
    <div className="prose prose-sm dark:prose-invert max-w-none">
        <CardHeader className="px-0 pt-0 pb-4">
          <CardTitle className="text-3xl font-bold text-primary font-dmSans">Privacy Policy for xveilai</CardTitle>
        </CardHeader>
        
          <p>Last Updated: 17 July 2025</p>

          <h2>1. Introduction</h2>
          <p>
            Welcome to xveilai. We are committed to protecting your privacy and handling your personal information in an open and transparent manner. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our application and services, in compliance with applicable data protection laws, including international standards like Europe's General Data Protection Regulation (GDPR) and South Africa's Protection of Personal Information Act (POPIA).
          </p>
          <p>
            By using our services, you agree to the collection and use of information in accordance with this policy.
          </p>

          <h2>2. Information We Collect</h2>
          <p>
            We collect information to provide and improve our services to you. The types of information we collect are:
          </p>
          <p>
            <strong>Personal Data You Provide:</strong> We collect information that you provide directly to us when you use our app. This includes, but is not limited to:
          </p>
          <ul>
            <li><strong>Account Information:</strong> Your name, email address, and password when you create an account.</li>
            <li><strong>User Content:</strong> Information you create and manage within our app, such as marketing campaigns, social media posts, and lead information.</li>
            <li><strong>Information from Third-Party Services:</strong> When you connect third-party services (like social media platforms such as Facebook, Instagram, TikTok, or Shopify) to your account, we may collect authentication tokens and other data necessary to provide our services. We only collect the information required to make the integration work.</li>
            <li><strong>Information You Collect About Your Leads:</strong> When you use our platform to gather leads, we store the information you collect (such as names, email addresses, and phone numbers) on your behalf. You are the controller of this data, and we act as the processor.</li>
          </ul>
          <p>
            <strong>Usage Data and Cookies:</strong> We automatically collect certain information when you visit and use our services. This may include your IP address, browser type, device information, and information collected through cookies and similar tracking technologies. Cookies help us understand how you use our app and improve your experience.
          </p>

          <h2>3. How We Use Your Information</h2>
          <p>
            We use the information we collect for various purposes, all aimed at providing and enhancing our service. These purposes include:
          </p>
          <ul>
            <li>To operate, maintain, and improve our services.</li>
            <li>To create and manage your account and provide you with customer support.</li>
            <li>To display your marketing campaigns, analytics, and lead data on your dashboard.</li>
            <li>To process actions you take within the app, such as creating a social media post or launching a new campaign.</li>
            <li>To communicate with you about service updates, security alerts, and administrative messages.</li>
            <li>To monitor and analyze trends, usage, and activities in connection with our services.</li>
          </ul>

          <h2>4. Sharing and Disclosure of Information</h2>
          <p>
            Your privacy is important to us. Here is how we handle sharing your data:
          </p>
          <ul>
            <li><strong>We do not sell your Personal Data.</strong> We will not share or sell the personal information you or your leads provide to any third party for their own marketing purposes.</li>
            <li><strong>With Third-Party Service Providers:</strong> We may share your information with vendors and service providers who need access to such information to carry out work on our behalf (e.g., cloud hosting providers). They are obligated not to disclose or use it for any other purpose.</li>
            <li><strong>For Legal Reasons:</strong> We may disclose your information if we are required to do so by law or in response to valid requests by public authorities.</li>
            <li><strong>With Your Consent:</strong> We may share your information with your consent or at your direction, such as when you authorize a third-party application to access your account.</li>
            <li><strong>International Data Transfers:</strong> Your information may be transferred to and maintained on computers located outside of South Africa where data protection laws may differ. We will ensure that adequate protection measures, as required by POPIA, are in place for any such transfers of personal information.</li>
          </ul>

          <h2>5. Data Security</h2>
          <p>
            We take reasonable measures to protect your personal information from loss, theft, misuse, and unauthorized access, disclosure, alteration, and destruction. We use security measures like data encryption and access controls to keep your data safe. However, please remember that no method of transmission over the Internet or method of electronic storage is 100% secure.
          </p>

          <h2>6. Data Retention</h2>
          <p>
            We retain your Personal Data for as long as your account is active or as needed to provide you with our services. We may also retain data for a limited period to comply with our legal obligations, resolve disputes, and enforce our agreements. Once the data is no longer needed, we will securely delete it.
          </p>

          <h2>7. Children's Privacy</h2>
          <p>
            Our service is not intended for use by anyone under the age of 18 ("Children"). We do not knowingly collect personally identifiable information from children. If you become aware that a child has provided us with Personal Data, please contact us.
          </p>

          <h2>8. Your Data Protection Rights (Including under POPIA)</h2>
          <p>
            You have certain rights regarding the personal information we hold about you. In accordance with POPIA and other applicable laws, these rights include:
          </p>
          <ul>
            <li><strong>The right to access:</strong> You can request copies of your personal information.</li>
            <li><strong>The right to rectification:</strong> You can ask us to correct any information you believe is inaccurate or complete information you believe is incomplete.</li>
            <li><strong>The right to erasure (deletion):</strong> You can ask us to delete your personal information, under certain conditions.</li>
            <li><strong>The right to object to processing:</strong> You have the right to object to our processing of your personal information, under certain conditions.</li>
            <li><strong>The right to restrict processing:</strong> You can ask us to restrict the processing of your personal information, under certain conditions.</li>
            <li><strong>The right to data portability:</strong> You can request that we transfer the data we have collected to another organization, or directly to you, under certain conditions.</li>
          </ul>
          <p>To exercise any of these rights, please contact our Information Officer using the details below.</p>
          
          <h2>9. Right to Lodge a Complaint</h2>
          <p>
            You have the right to lodge a complaint with the appropriate data protection authority if you believe we have not complied with applicable data protection laws. If you are in South Africa, you may contact the Information Regulator:
          </p>
          <p>
            The Information Regulator (South Africa)
            <br />
            Website: <a href="https://www.justice.gov.za/inforeg/" target="_blank" rel="noopener noreferrer">https://www.justice.gov.za/inforeg/</a>
          </p>

          <h2>10. Changes to This Privacy Policy</h2>
          <p>
            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date at the top. We encourage you to review this Privacy Policy periodically for any changes.
          </p>

          <h2>11. Contact Us / Information Officer</h2>
          <p>
            In compliance with POPIA, we have appointed an Information Officer who is responsible for overseeing our data protection strategy and implementation. If you have any questions about this Privacy Policy or wish to exercise your rights, please contact our Information Officer:
          </p>
          <p>
            The information officer.
            <br />
            Email: <a href="mailto:contact@xveilai.com">contact@xveilai.com</a>
            <br />
            Website: <a href="https://xveilai.com" target="_blank" rel="noopener noreferrer">xveilai.com</a>
          </p>
    </div>
  );
}
