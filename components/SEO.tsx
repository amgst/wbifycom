import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

interface SEOProps {
    title: string;
    description: string;
    canonical?: string;
    image?: string;
    type?: 'website' | 'article';
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    tags?: string[];
    noindex?: boolean;
    structuredData?: object;
}

const SEO: React.FC<SEOProps> = ({
    title,
    description,
    canonical,
    image,
    type = 'website',
    publishedTime,
    modifiedTime,
    author,
    tags,
    noindex = false,
    structuredData
}) => {
    const location = useLocation();
    const fullTitle = title.toLowerCase().includes('wbify') ? title : `${title} | wbify Creative Studio`;
    const siteUrl = 'https://www.wbify.com';
    // Canonical is effectively required: default to the current path so a page
    // can never silently ship without one.
    const canonicalPath = canonical ?? location.pathname;
    const fullCanonical = `${siteUrl}${canonicalPath}`;
    // Share image: the page's own image when it is a real URL or site path,
    // otherwise the site-wide 1200x630 card in /public/og-image.png.
    const usableImage = image && (/^https?:\/\//i.test(image) || image.startsWith('/')) ? image : '/og-image.png';
    const fullImage = usableImage.startsWith('http') ? usableImage : `${siteUrl}${usableImage}`;

    // Site-wide Organization/WebSite data lives once in index.html; pages
    // only add their own structured data here.
    const structuredDataToRender = structuredData;

    return (
        <Helmet>
            {/* Basic Meta Tags */}
            <title>{fullTitle}</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={fullCanonical} />
            {noindex && <meta name="robots" content="noindex, nofollow" />}
            {!noindex && <meta name="robots" content="index, follow" />}

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={type} />
            <meta property="og:url" content={fullCanonical} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={fullImage} />
            <meta property="og:site_name" content="wbify Creative Studio" />

            {/* Twitter Card */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:url" content={fullCanonical} />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={fullImage} />

            {/* Article specific meta tags */}
            {type === 'article' && (
                <>
                    {publishedTime && <meta property="article:published_time" content={publishedTime} />}
                    {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
                    {author && <meta property="article:author" content={author} />}
                    {tags && tags.map((tag, index) => (
                        <meta key={index} property="article:tag" content={tag} />
                    ))}
                </>
            )}

            {/* Structured Data (JSON-LD) */}
            {structuredDataToRender && (
                <script type="application/ld+json">
                    {JSON.stringify(structuredDataToRender)}
                </script>
            )}
        </Helmet>
    );
};

export default SEO;


