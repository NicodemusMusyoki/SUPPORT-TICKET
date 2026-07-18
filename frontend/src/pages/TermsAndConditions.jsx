import React from 'react';
import { Link } from 'react-router-dom';

const TermsAndConditions = () => {
  return (
    <div className="container py-5">
      <div className="card border-0 shadow-lg">
        <div className="card-body p-5">
          <h1 className="text-center mb-4">Terms and Conditions</h1>
          <p className="text-center text-muted mb-5">Last updated: January 2024</p>
          
          <div className="mb-4">
            <h5>1. Acceptance of Terms</h5>
            <p>By accessing or using our services, you agree to be bound by these Terms and Conditions. If you disagree with any part, please do not use our services.</p>
          </div>
          
          <div className="mb-4">
            <h5>2. Account Registration</h5>
            <p>When you register an account with us, you must provide accurate, complete, and current information. You are solely responsible for maintaining the confidentiality of your password and account. You agree to notify us immediately of any unauthorized use of your account.</p>
          </div>
          
          <div className="mb-4">
            <h5>3. Services We Provide</h5>
            <p>We offer website creation, domain registration, software development, and technical support services. Service descriptions and pricing are available on our website.</p>
          </div>
          
          <div className="mb-4">
            <h5>4. User Responsibilities</h5>
            <p>You agree to use our services only for lawful purposes. You may not:</p>
            <ul>
              <li>Use our services for any illegal activity</li>
              <li>Upload malicious code or viruses</li>
              <li>Harass, abuse, or harm others</li>
              <li>Impersonate any person or entity</li>
              <li>Attempt to gain unauthorized access to our systems</li>
            </ul>
          </div>
          
          <div className="mb-4">
            <h5>5. Payments and Refunds</h5>
            <p><strong>Website Creation:</strong> 50% deposit required to start. Final 50% due upon completion. 14-day money-back guarantee.</p>
            <p><strong>Domain Registration:</strong> Non-refundable once registered.</p>
            <p><strong>Monthly Services:</strong> Billed monthly. Cancel anytime with 30-day notice.</p>
          </div>
          
          <div className="mb-4">
            <h5>6. Intellectual Property</h5>
            <p>All content, logos, designs, and code remain our property until full payment is received. Upon full payment, you own the final website design. However, our underlying code and systems remain our intellectual property.</p>
          </div>
          
          <div className="mb-4">
            <h5>7. Limitation of Liability</h5>
            <p>To the maximum extent permitted by law, we shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our services.</p>
          </div>
          
          <div className="mb-4">
            <h5>8. Service Availability</h5>
            <p>We strive for 99.9% uptime but do not guarantee uninterrupted service. Scheduled maintenance will be announced in advance.</p>
          </div>
          
          <div className="mb-4">
            <h5>9. Termination</h5>
            <p>We may suspend or terminate your account if you violate these terms. You may delete your account at any time through your dashboard.</p>
          </div>
          
          <div className="mb-4">
            <h5>10. Changes to Terms</h5>
            <p>We may update these terms periodically. Continued use of our services constitutes acceptance of the updated terms.</p>
          </div>
          
          <div className="mb-4">
            <h5>11. Governing Law</h5>
            <p>These terms are governed by the laws of your jurisdiction. Any disputes shall be resolved through binding arbitration.</p>
          </div>
          
          <div className="mb-4">
            <h5>12. Contact Us</h5>
            <p>If you have questions about these Terms, please contact us at:</p>
            <p><strong>Email:</strong> legal@supportticket.com<br />
            <strong>Phone:</strong> +1 (555) 123-4567<br />
            <strong>Address:</strong> 123 Support Street, Tech City, TC 12345</p>
          </div>
          
          <div className="text-center mt-5 pt-3 border-top">
            <Link to="/register" className="btn btn-primary px-4 rounded-pill">Back to Registration</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
