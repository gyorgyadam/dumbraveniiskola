import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  type JSXConvertersFunction,
  RichText as LexicalRichText,
} from '@payloadcms/richtext-lexical/react'

import { asMedia } from '@/lib/media'

import { VideoView, type VideoFields } from './VideoView'

type Props = { data: unknown; className?: string }

/**
 * A szövegbe ágyazott képeket is a hozzájárulás-szűrőn engedjük át:
 * a „Nyilvánosan megjelenhet” jelölő nélküli kép egyszerűen kimarad.
 */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: (args) => {
    const { node } = args
    if (node.relationTo === 'media' && !asMedia(node.value)) return null
    const fallback = defaultConverters.upload
    return typeof fallback === 'function' ? fallback(args) : null
  },
  blocks: {
    video: ({ node }: { node: { fields: VideoFields } }) => (
      <div className="prose-video">
        <VideoView fields={node.fields} />
      </div>
    ),
  },
})

/** A Payload Lexical szövegét a beépített konverterekkel rendereli. */
export const RichText = ({ data, className = 'prose' }: Props) => {
  if (!data || typeof data !== 'object') return null
  return (
    <div className={className}>
      <LexicalRichText data={data as SerializedEditorState} converters={converters} />
    </div>
  )
}
