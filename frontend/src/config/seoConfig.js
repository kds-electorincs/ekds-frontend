export const SITE_URL = 'https://kdselectronics.com';

export const BRAND_INFO = {
  name: 'KDS Electronics Ltd',
  legalName: 'K&DS Electronic Limited',
  alternateNames: ['KDS Electronics', 'KDS Electronics Industrial Supply Ltd'],
  description:
    'Authorized industrial distributor of electronic components, semiconductors, passives, and electromechanical parts serving OEMs and engineers in India and worldwide.',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.svg`,
  ogImage: `${SITE_URL}/og-default.png`,
  email: 'Prakash@kdselectronics.com',
  phone: '+91 99258 01333',
  address: {
    streetAddress: 'MM Enterprise, 7-Maninagar Main Rd, near Ashok Garden, Mavadi Plot',
    addressLocality: 'Rajkot',
    addressRegion: 'Gujarat',
    postalCode: '360004',
    addressCountry: 'IN',
  },
  areaServed: ['IN', 'Worldwide'],
  // TODO: Add verified LinkedIn, Google Business Profile, and Crunchbase URLs when available
  sameAs: [],
};

export const CONTACT_FAQS = [
  {
    q: 'How do I place a bulk B2B or OEM component order?',
    a: 'You can upload your bill of materials (BOM) on our Quotations page, or submit a request directly via our contact form. Our procurement team generates volume pricing within 24 business hours.',
  },
  {
    q: 'Are all electronic components factory-certified and traceable?',
    a: 'Every component shipped by KDS Electronics includes manufacturer lot traceability documentation and anti-counterfeit screening adhering to ISO 9001:2015 processes.',
  },
  {
    q: 'What are your cut-off times for same-day dispatch?',
    a: 'In-stock orders confirmed before 17:00 IST Monday through Friday ship out the same day via priority courier partners.',
  },
  {
    q: 'Can I request product samples before placing a large production order?',
    a: 'Yes. Contact our sales team with your project requirements and component part numbers to request sample quantities for prototyping.',
  },
];

export const ROUTE_SEO = {
  '/': {
    title: 'Electronic Components & B2B Spares | KDS Electronics Ltd',
    description:
      'Source factory-traceable semiconductors, passives, and industrial spares in India and worldwide. Request fast BOM quotes or order online.',
    indexable: true,
    changefreq: 'daily',
    priority: '1.0',
    h1: 'High-Precision Electronic Components & Spares',
  },
  '/products': {
    title: 'Electronic Component Catalog | KDS Electronics Ltd',
    description:
      'Browse capacitors, microcontrollers, semiconductors, and industrial parts with live stock, multi-currency pricing, and bulk breaks.',
    indexable: true,
    changefreq: 'daily',
    priority: '0.9',
    h1: 'Electronic Components Catalog',
  },
  '/about': {
    title: 'About KDS Electronics Ltd | Authorized Component Supply',
    description:
      'Learn about KDS Electronics Ltd in Rajkot, India: ISO 9001:2015 traceable sourcing, OEM BOM procurement, and global delivery.',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.7',
    h1: 'Powering Global Electronics Innovation',
  },
  '/contact': {
    title: 'Contact Sales & BOM Quote Desk | KDS Electronics Ltd',
    description:
      'Contact KDS Electronics Ltd for bulk OEM component pricing, sample requests, and technical procurement support in India and worldwide.',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.8',
    h1: 'Contact KDS Electronics Procurement',
  },
  '/privacy-policy': {
    title: 'Privacy Policy & DPDP Notice | KDS Electronics Ltd',
    description:
      'Read the KDS Electronics Ltd Privacy Notice, cookie consent policy, and DPDP Act 2023 data principal rights.',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.4',
    h1: 'Privacy Notice & DPDP Policy',
  },
  '/privacy-grievance': {
    title: 'Privacy Grievance Redressal | KDS Electronics Ltd',
    description:
      'Submit a DPDP Act 2023 privacy grievance or data access request to KDS Electronics Ltd.',
    indexable: true,
    changefreq: 'yearly',
    priority: '0.3',
    h1: 'Privacy Grievance Form',
  },
  '/login': {
    title: 'Sign In | KDS Electronics Ltd',
    description: 'Sign in to your KDS Electronics customer or B2B procurement account.',
    indexable: false,
  },
  '/register': {
    title: 'Create Account | KDS Electronics Ltd',
    description: 'Register for a KDS Electronics B2B or engineering procurement account.',
    indexable: false,
  },
  '/forgot-password': {
    title: 'Reset Password | KDS Electronics Ltd',
    description: 'Reset your KDS Electronics account password.',
    indexable: false,
  },
  '/cart': {
    title: 'Shopping Cart | KDS Electronics Ltd',
    description: 'Review your selected electronic components before checkout.',
    indexable: false,
  },
  '/checkout': {
    title: 'Checkout | KDS Electronics Ltd',
    description: 'Complete your electronic component order with GST invoicing and express shipping.',
    indexable: false,
  },
  '/orders': {
    title: 'Order Tracking | KDS Electronics Ltd',
    description: 'Track your KDS Electronics component order status.',
    indexable: false,
  },
  '/404': {
    title: 'Page Not Found (404) | KDS Electronics Ltd',
    description: 'The requested page could not be found on KDS Electronics Ltd.',
    indexable: false,
  },
};
