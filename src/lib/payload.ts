import config from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'

export const payloadClient = () => getPayload({ config })

/** Előnézeti módban (szerkesztő) a piszkozatokat is mutatjuk. */
export const isPreview = async (): Promise<boolean> => (await draftMode()).isEnabled
