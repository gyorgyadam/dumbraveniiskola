import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'

type Props = { data: unknown; className?: string }

/** A Payload Lexical szövegét a beépített konverterekkel rendereli. */
export const RichText = ({ data, className = 'prose' }: Props) => {
  if (!data || typeof data !== 'object') return null
  return (
    <div className={className}>
      <LexicalRichText data={data as SerializedEditorState} />
    </div>
  )
}
