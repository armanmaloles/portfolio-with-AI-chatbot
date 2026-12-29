import { Helmet } from 'react-helmet-async'
import { projects } from '../data/portfolio'

const DEFAULT_TITLE = 'Arman Maloles | Full-Stack Web Developer'
const DEFAULT_DESCRIPTION =
  'Full-Stack Web Developer portfolio showcasing web development projects, technical skills, and experience.'
const DEFAULT_KEYWORDS =
  'Arman Maloles, Full-Stack Developer, Web Development, React, TypeScript, Node.js'
const DEFAULT_AUTHOR = 'Arman Maloles'
const DEFAULT_URL = 'https://armanmaloles.vercel.app'
const DEFAULT_IMAGE = `${DEFAULT_URL}/qwe.png`

export interface SEOProps {
  title?: string
  description?: string
  keywords?: string
  author?: string
  image?: string
  url?: string
  type?: string
  noindex?: boolean
}

function toAbsoluteHttpUrl(value: string, property: string) {
  let parsedUrl: URL

  try {
    parsedUrl = new URL(value, DEFAULT_URL)
  } catch {
    throw new TypeError(`SEO ${property} must be a valid URL.`)
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new TypeError(`SEO ${property} must use HTTP or HTTPS.`)
  }

  return parsedUrl.href
}

export default function SEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  keywords = DEFAULT_KEYWORDS,
  author = DEFAULT_AUTHOR,
  image = DEFAULT_IMAGE,
  url = DEFAULT_URL,
  type = 'website',
  noindex = false,
}: SEOProps) {
  const canonicalUrl = toAbsoluteHttpUrl(url, 'url')
  const imageUrl = toAbsoluteHttpUrl(image, 'image')
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Arman Maloles',
      url: canonicalUrl,
      image: imageUrl,
      jobTitle: 'Full-Stack Web Developer',
      email: 'armanmaloles@gmail.com',
      telephone: '+63 994 573 7703',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Malvar',
        addressRegion: 'Batangas',
        addressCountry: 'PH',
      },
      sameAs: ['https://github.com/armanmaloles'],
      knowsAbout: [
        'React',
        'TypeScript',
        'Express.js',
        'Node.js',
        'PostgreSQL',
        'MongoDB',
        'Docker',
        'Playwright',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Arman Maloles Portfolio Projects',
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'CreativeWork',
          name: project.name,
          description: project.description,
          keywords: project.technologies.join(', '),
          ...(project.liveUrl && { url: project.liveUrl }),
        },
      })),
    },
  ]

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="author" content={author} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
  )
}
