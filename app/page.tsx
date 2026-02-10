'use client'

import { useState, useEffect } from 'react'

interface Note {
  id: string
  title: string
  content: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: [] as string[]
  })
  const [tagInput, setTagInput] = useState('')

  useEffect(() => {
    const stored = localStorage.getItem('notes')
    if (stored) {
      setNotes(JSON.parse(stored))
    } else {
      const sampleNotes: Note[] = [
        {
          id: '1',
          title: 'Welcome to Notes App',
          content: 'This is a mobile-friendly notes app with tags and search. Try creating your own notes!',
          tags: ['welcome', 'tutorial'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          title: 'Shopping List',
          content: 'Milk, eggs, bread, cheese, tomatoes, chicken, pasta',
          tags: ['shopping', 'groceries'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '3',
          title: 'Project Ideas',
          content: 'Build a weather app, create a portfolio website, develop a task manager',
          tags: ['ideas', 'projects'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
      setNotes(sampleNotes)
      localStorage.setItem('notes', JSON.stringify(sampleNotes))
    }
  }, [])

  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem('notes', JSON.stringify(notes))
    }
  }, [notes])

  const allTags = Array.from(new Set(notes.flatMap(note => note.tags))).sort()

  const filteredNotes = notes.filter(note => {
    const matchesSearch = searchQuery === '' ||
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesTags = selectedTags.length === 0 ||
      selectedTags.every(tag => note.tags.includes(tag))

    return matchesSearch && matchesTags
  })

  const openModal = (note?: Note) => {
    if (note) {
      setEditingNote(note)
      setFormData({
        title: note.title,
        content: note.content,
        tags: note.tags
      })
    } else {
      setEditingNote(null)
      setFormData({ title: '', content: '', tags: [] })
    }
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingNote(null)
    setFormData({ title: '', content: '', tags: [] })
    setTagInput('')
  }

  const handleSave = () => {
    if (!formData.title.trim()) return

    if (editingNote) {
      setNotes(notes.map(note =>
        note.id === editingNote.id
          ? { ...note, ...formData, updatedAt: new Date().toISOString() }
          : note
      ))
    } else {
      const newNote: Note = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      setNotes([newNote, ...notes])
    }
    closeModal()
  }

  const handleDelete = () => {
    if (editingNote && confirm('Are you sure you want to delete this note?')) {
      setNotes(notes.filter(note => note.id !== editingNote.id))
      closeModal()
    }
  }

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase()
    if (tag && !formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: [...formData.tags, tag] })
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(tag => tag !== tagToRemove) })
  }

  const toggleTagFilter = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="app-container">
      <div className="header">
        <h1>Notes</h1>
        <div className="search-box">
          <input
            type="text"
            className="search-input"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="tags-filter">
          {allTags.map(tag => (
            <button
              key={tag}
              className={`tag-chip ${selectedTags.includes(tag) ? 'active' : ''}`}
              onClick={() => toggleTagFilter(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      <div className="notes-container">
        {filteredNotes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <p>{searchQuery || selectedTags.length > 0 ? 'No notes found' : 'No notes yet. Create your first note!'}</p>
          </div>
        ) : (
          filteredNotes.map(note => (
            <div key={note.id} className="note-card" onClick={() => openModal(note)}>
              <div className="note-title">{note.title}</div>
              <div className="note-content">{note.content}</div>
              {note.tags.length > 0 && (
                <div className="note-tags">
                  {note.tags.map(tag => (
                    <span key={tag} className="note-tag">{tag}</span>
                  ))}
                </div>
              )}
              <div className="note-date">{formatDate(note.updatedAt)}</div>
            </div>
          ))
        )}
      </div>

      <button className="add-button" onClick={() => openModal()}>
        +
      </button>

      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingNote ? 'Edit Note' : 'New Note'}</h2>
              <button className="close-button" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter note title..."
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Content</label>
                <textarea
                  className="form-textarea"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Enter note content..."
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tags</label>
                <div className="tags-input-container">
                  {formData.tags.map(tag => (
                    <div key={tag} className="tag-item">
                      <span>{tag}</span>
                      <button className="tag-remove" onClick={() => removeTag(tag)}>×</button>
                    </div>
                  ))}
                  <input
                    type="text"
                    className="tag-input"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addTag()
                      }
                    }}
                    placeholder="Add tag..."
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              {editingNote && (
                <button className="button button-danger" onClick={handleDelete}>
                  Delete
                </button>
              )}
              <button className="button button-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button
                className="button button-primary"
                onClick={handleSave}
                disabled={!formData.title.trim()}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
