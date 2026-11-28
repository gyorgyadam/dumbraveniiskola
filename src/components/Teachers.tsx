import type { Teacher } from '@/payload-types'
import { mediaUrl } from '@/lib/media'

import { RichText } from './RichText'

export const TeachersList = ({ teachers }: { teachers: Teacher[] }) => (
  <div className="teachers">
    {teachers.map((t) => {
      const photo = mediaUrl(t.photo, 'card')
      return (
        <div className="teacher" key={t.id}>
          {photo ? (
            <img className="teacher__photo" src={photo} alt={t.name} />
          ) : (
            <div className="teacher__photo" aria-hidden="true" />
          )}
          <div>
            <h3>{t.name}</h3>
            {t.role ? <div className="teacher__role">{t.role}</div> : null}
            <RichText data={t.bio} />
          </div>
        </div>
      )
    })}
  </div>
)
