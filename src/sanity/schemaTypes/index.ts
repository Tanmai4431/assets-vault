import { type SchemaTypeDefinition } from 'sanity'
import { assetType } from './assetType'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [assetType],
}
