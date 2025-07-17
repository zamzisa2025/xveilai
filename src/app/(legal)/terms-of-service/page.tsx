import { CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsOfServicePage() {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
        <CardHeader className="px-0 pt-0 pb-4">
          <CardTitle className="text-3xl font-bold text-primary font-dmSans">Terms of Service for Xveilai</CardTitle>
        </CardHeader>
        
          <p>Last Updated: 17 July 2025</p>

          <h2>1. Agreement to Terms</h2>
          <p>
            By accessing or using our application and services ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of the terms, then you may not access the Service. This is a legally binding agreement between you and Xveilai.
          </p>

          <h2>2. Description of Service</h2>
          <p>
            Xveilai is a marketing analytics application that allows users to connect their third-party marketing and sales accounts (such as Facebook, Instagram, TikTok, and Shopify) to view and analyze their performance data in a central dashboard.
          </p>

          <h2>3. User Accounts</h2>
          <p>
            When you create an account with us, you must provide information that is accurate and complete. You are responsible for safeguarding your password and for any activities or actions under your password. You agree not to disclose your password to any third party.
          </p>

          <h2>4. User Responsibilities &amp; Acceptable Use</h2>
          <p>
            You agree not to misuse the Service. For example, you must not:
          </p>
          <ul>
            <li>Use the Service for any illegal or unauthorized purpose.</li>
            <li>Interfere with or disrupt the servers or networks connected to the Service.</li>
            <li>Attempt to gain unauthorized access to the Service or its related systems.</li>
          </ul>
          <p>
            You are solely responsible for the data you collect and the content you manage through our Service, and for complying with all applicable laws related to that data.
          </p>

          <h2>5. Intellectual Property</h2>
          <p>
            The Service and its original content, features, and functionality are and will remain the exclusive property of Xveilai. Our trademarks may not be used in connection with any product or service without our prior written consent. You retain all ownership rights to the data you connect to and generate within your account (your "User Content").
          </p>
          
          <h2>6. Third-Party Services</h2>
          <p>
            Our Service allows you to connect to third-party services (e.g., Facebook, Instagram, Shopify). We are not responsible for the data, practices, or availability of these third-party services. Your relationship with such third-party services is governed by their respective terms and privacy policies.
          </p>

          <h2>7. Termination</h2>
          <p>
            We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms. You may terminate your account at any time by contacting us.
          </p>

          <h2>8. Disclaimer of Warranties &amp; Limitation of Liability</h2>
          <p>
            The Service is provided on an "AS IS" and "AS AVAILABLE" basis. Your use of the Service is at your sole risk. Xveilai does not warrant that the results of using the Service will meet your requirements.
          </p>
          <p>
            In no event shall Xveilai be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, or other intangible losses, resulting from your use of the Service.
          </p>

          <h2>9. Governing Law</h2>
          <p>
            These Terms shall be governed and construed in accordance with the laws of South Africa, without regard to its conflict of law provisions.
          </p>

          <h2>10. Changes to Terms</h2>
          <p>
            We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will provide notice of any changes by posting the new Terms on our site.
          </p>

          <h2>11. Contact Us</h2>
          <p>
            If you have any questions about these Terms, please contact us at: <a href="mailto:contact@xveilai.com">contact@xveilai.com</a>.
          </p>
    </div>
  );
}
