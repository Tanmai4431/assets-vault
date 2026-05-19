import { defineQuery } from 'next-sanity'

const assetFields = /* groq */ `
  _id,
  title,
  assetType,
  url,
  tags,
  createdAt,
  image {
    asset->{ _id, url, metadata { lqip, dimensions } },
    alt,
    hotspot,
    crop
  },
  file {
    asset->{ _id, url, originalFilename }
  }
`

export const ASSETS_QUERY = defineQuery(/* groq */ `
  *[_type == "asset"] | order(createdAt desc) {
    ${assetFields}
  }
`)

export const ASSETS_BY_TYPE_QUERY = defineQuery(/* groq */ `
  *[_type == "asset" && assetType == $type] | order(createdAt desc) {
    ${assetFields}
  }
`)

export const ASSETS_SEARCH_QUERY = defineQuery(/* groq */ `
  *[_type == "asset" && (title match $q || $q in tags)] | order(createdAt desc) {
    ${assetFields}
  }
`)

export const ASSETS_SEARCH_AND_TYPE_QUERY = defineQuery(/* groq */ `
  *[_type == "asset" && assetType == $type && (title match $q || $q in tags)] | order(createdAt desc) {
    ${assetFields}
  }
`)
