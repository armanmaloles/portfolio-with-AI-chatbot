import { Helmet } from 'react-helmet-async'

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
    </Helmet>
  )
}
