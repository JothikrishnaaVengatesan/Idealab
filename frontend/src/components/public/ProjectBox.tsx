import { useState } from 'react'
import DetailModal from './DetailModal'

interface ProjectBoxProps {
  project: {
    id: number | string
    title: string
    description?: string | null
    category?: string | null
    status?: string | null
    thumbnail_url?: string | null
    image_url?: string | null
    year?: number | null
    github_url?: string | null
    demo_url?: string | null
    team_members?: string[] | null
    tech_stack?: string[] | null
    department?: string | null
    is_featured?: boolean
  }
}

export default function ProjectBox({ project }: ProjectBoxProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const description = project.description || ''
  const category = project.category || 'Project'
  const status = project.status || 'active'
  const imageUrl = project.thumbnail_url || project.image_url || null

  const shortDesc = description.length > 80 ? `${description.slice(0, 80)}...` : description

  const teamStr = Array.isArray(project.team_members)
    ? project.team_members.join(', ')
    : project.department || 'IDEA LAB Team'

  return (
    <>
      <div
        className="pcard fade-up cursor-pointer hover:-translate-y-1 transition-transform duration-300"
        onClick={() => setIsModalOpen(true)}
      >
        <div className="pcard-img" style={{ backgroundImage: imageUrl ? `url(${imageUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
          {!imageUrl && <span className="mi" style={{ color: 'var(--text2)' }}>science</span>}
        </div>
        <div className="pcard-body">
          <span className="ptag">{category}</span>
          <h3>{project.title}</h3>
          {shortDesc && <p>{shortDesc}</p>}
          <div className="pmeta">
            <span className="paward" style={{ color: status === 'completed' ? 'var(--accent2)' : 'var(--accent)' }}>
              <span className="mi" style={{ fontSize: '.9rem' }}>{status === 'completed' ? 'check_circle' : 'sync'}</span> {status.toUpperCase()}
            </span>
            {project.year && <span style={{ fontSize: '0.75rem', color: 'var(--text2)', marginLeft: '0.5rem' }}>{project.year}</span>}
          </div>
        </div>
      </div>

      <DetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={project.title}
        badge={category}
        subtitle={status.toUpperCase()}
        image={imageUrl || undefined}
        description={description}
        date={project.year?.toString() || 'N/A'}
        mentor={project.department || 'IDEA LAB'}
        team={teamStr}
      />
    </>
  )
}
