type PlacardProps = {
  title: string
  accent?: string
  caption?: string
  image?: 'movement' | 'community'
  tone?: 'dark' | 'lime' | 'paper'
  className?: string
}

export default function Placard({ title, accent, caption, image, tone = 'dark', className = '' }: PlacardProps) {
  return (
    <aside className={`editorial-placard placard-${tone} ${image ? 'placard-photo' : ''} ${className}`}>
      {image && <img src={`${import.meta.env.BASE_URL}editorial/${image}.webp`} alt="" aria-hidden="true" />}
      <div className="placard-inner">
        <p className="placard-quote">{title}{accent && <span>{accent}</span>}</p>
        {caption && <p className="placard-caption">{caption}</p>}
      </div>
    </aside>
  )
}
