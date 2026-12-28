export interface ShopifyPackage {
    id: string;
    name: string;
    price: number;
    summary: string;
    includesPlan?: string;
    features: string[];
    popular?: boolean;
}

// Shown on /shopify. The package buttons pass the id to /inquiry, which adds
// the chosen package to the brief.
export const shopifyPackages: ShopifyPackage[] = [
    {
        id: 'basic',
        name: 'Basic Store',
        price: 299,
        summary: 'For a new dropshipping business or a simple brand store.',
        features: [
            'Premium theme installation',
            'Up to 10 products uploaded',
            'Payment gateway setup',
            'Basic SEO setup',
            '5 pages (About, Contact, etc.)',
            'Mobile responsive',
        ],
    },
    {
        id: 'pro',
        name: 'Pro Growth',
        price: 599,
        summary: 'For businesses ready to grow, with marketing set up from the start.',
        includesPlan: 'Basic',
        popular: true,
        features: [
            'Up to 30 products uploaded',
            'Social media integration',
            'Email marketing setup',
            'Speed optimization',
            'Logo design included',
            '1 month of support',
        ],
    },
    {
        id: 'ultimate',
        name: 'Ultimate Brand',
        price: 1299,
        summary: 'A fully custom, high-performance store with automation.',
        includesPlan: 'Pro',
        features: [
            'Unlimited products',
            'Custom Liquid coding',
            'Advanced SEO and analytics',
            'Dropshipping automation',
            'Facebook and Google Ads setup',
            '3 months of support',
        ],
    },
];

export const formatPackagePrice = (price: number) => `$${price.toLocaleString('en-US')}`;
