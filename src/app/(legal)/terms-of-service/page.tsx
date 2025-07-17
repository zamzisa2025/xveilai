import { CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsOfServicePage() {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
        <CardHeader className="px-0 pt-0 pb-4">
          <CardTitle className="text-3xl font-bold text-primary font-dmSans">Terms of Service</CardTitle>
        </CardHeader>
        
          <p>Last Updated: 17 July 2025</p>

          <h2>1. Agreement to Terms</h2>
          <p>
            By using our services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
          </p>

          <h2>2. Description of Service</h2>
          <p>
            xveil.ai provides an AI-powered marketing platform designed to help users with content creation, social media analytics, and marketing strategy. The services are provided on an "as is" and "as available" basis.
          </p>

          <h2>3. User Accounts</h2>
          <p>
            To access most features of the service, you must register for an account. You are responsible for safeguarding your account information and for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account.
          </p>

          <h2>4. User Conduct</h2>
          <p>
            You agree not to misuse the services or help anyone else to do so. This includes, but is not limited to:
          </p>
          <ul>
            <li>Violating any laws or regulations.</li>
            <li>Infringing on the intellectual property rights of others.</li>
            <li>Uploading or sharing any content that is unlawful, harmful, or obscene.</li>
            <li>Distributing viruses or other harmful computer code.</li>
          </ul>

          <h2>5. Intellectual Property</h2>
          <p>
            We own all right, title, and interest in and to the services and our brand. You retain all rights to the content you create and upload to our platform. By using our services, you grant us a license to use, display, and distribute your content as necessary to provide the services to you.
          </p>
          
          <h2>6. Termination</h2>
          <p>
            We may terminate or suspend your access to our services at any time, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
          </p>

          <h2>7. Disclaimer of Warranties</h2>
          <p>
            Our services are provided "as is." We make no warranties, express or implied, regarding the operation or availability of the services.
          </p>

          <h2>8. Limitation of Liability</h2>
          <p>
            In no event shall xveil.ai, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the service.
          </p>

          <h2>9. Governing Law</h2>
          <p>
            These Terms shall be governed and construed in accordance with the laws of South Africa, without regard to its conflict of law provisions.
          </p>

          <h2>10. Changes to Terms</h2>
          <p>
            We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will provide notice of any changes by posting the new Terms of Service on this page.
          </p>

          <h2>11. Contact Us</h2>
          <p>
            If you have any questions about these Terms, please contact us at: <a href="mailto:contact@xveilai.com">contact@xveilai.com</a>.
          </p>
    </div>
  );
}
