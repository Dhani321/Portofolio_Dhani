import { useEffect, useState } from 'react'
import { getTechStacks as fetchTechStacksApi, createTechStack as createTechStackApi, deleteTechStack as deleteTechStackApi, getImageUrl } from "../../api";
import { Boxes, Upload, Trash2, ImageIcon, Plus } from 'lucide-react'

const Card = ({ children, className = '' }) => (
  <div className={`relative group ${className}`}>
    <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-2xl blur opacity-10 group-hover:opacity-25 transition duration-500" />
    <div className="relative bg-white/5 backdrop-blur-xl border border-white/12 rounded-2xl h-full">
      {children}
    </div>
  </div>
)

const SkeletonCard = () => (
  <div className="relative">
    <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-2xl blur opacity-10" />
    <div className="relative bg-white/5 border border-white/12 rounded-2xl overflow-hidden p-4">
      <div className="w-12 h-12 mx-auto bg-white/5 animate-pulse rounded-full mb-3" />
      <div className="w-20 h-4 mx-auto bg-white/5 animate-pulse rounded" />
    </div>
  </div>
)

const TechStackCard = ({ stack, onDelete }) => {
  const [imgLoaded, setImgLoaded] = useState(false)

  return (
    <div className="relative group">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-2xl blur opacity-10 group-hover:opacity-30 transition duration-500" />
      <div className="relative bg-white/5 border border-white/12 rounded-2xl p-4 flex flex-col items-center justify-center transition-all duration-300 hover:bg-white/10 overflow-hidden">
        
        {!imgLoaded && (
          <div className="w-12 h-12 bg-white/5 animate-pulse rounded-full mb-3" />
        )}
        <img
          src={stack.icon_url?.startsWith('/uploads') ? getImageUrl(stack.icon_url) : stack.icon_url}
          alt={stack.name}
          onLoad={() => setImgLoaded(true)}
          className={`w-12 h-12 object-contain mb-3 group-hover:scale-110 transition-transform duration-500 ${imgLoaded ? 'block' : 'hidden'}`}
        />
        <h3 className="text-white text-sm font-medium">{stack.name}</h3>

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-end p-3">
          <button
            onClick={() => onDelete(stack.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 text-xs w-full justify-center hover:bg-red-500/30 transition-colors mt-2"
          >
            <Trash2 className="w-3 h-3" /> Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TechStacks() {
  const [techStacks, setTechStacks] = useState([])
  const [file, setFile] = useState(null)
  const [name, setName] = useState('')
  const [preview, setPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchTechStacks = async () => {
    setLoading(true)
    try {
      const data = await fetchTechStacksApi()
      setTechStacks(data || [])
    } catch (err) {
      console.error('Failed to fetch tech stacks:', err)
    }
    setLoading(false)
  }

  useEffect(() => { fetchTechStacks() }, [])

  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const uploadTechStack = async () => {
    if (!file || !name.trim()) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('icon', file)
      formData.append('name', name)
      
      await createTechStackApi(formData)
      setFile(null)
      setPreview(null)
      setName('')
      fetchTechStacks()
    } catch (err) {
      console.error('Failed to upload tech stack:', err)
      alert('Failed to upload: ' + err.message)
    }
    setUploading(false)
  }

  const deleteTechStack = async (id) => {
    if (!confirm('Delete this tech stack?')) return
    try {
      await deleteTechStackApi(id)
      fetchTechStacks()
    } catch (err) {
      console.error('Failed to delete tech stack:', err)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-xl blur opacity-50" />
          <div className="relative w-9 h-9 bg-[#030014] rounded-xl border border-white/15 flex items-center justify-center">
            <Boxes className="w-4 h-4 text-indigo-400" />
          </div>
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Tech Stack</h1>
          <p className="text-gray-500 text-xs">
            {loading ? 'Loading...' : `${techStacks.length} tech stacks total`}
          </p>
        </div>
      </div>

      {/* Upload Card */}
      <Card>
        <div className="p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-400" /> Add Tech Stack
          </h2>

          <div className="space-y-3">
            <label className="text-sm font-medium text-white/80">Technology Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. ReactJS"
              className="w-full bg-[#0d0d22] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>

          <label
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
            className={`flex flex-col items-center justify-center w-full min-h-[160px] rounded-xl border-2 border-dashed cursor-pointer transition-all duration-300 mt-4 ${
              dragOver ? 'border-indigo-400/60 bg-indigo-500/10' : 'border-white/12 bg-white/4 hover:border-indigo-500/35 hover:bg-white/7'
            }`}
          >
            {preview ? (
              <img src={preview} alt="preview" className="max-h-24 object-contain rounded-lg p-2" />
            ) : (
              <div className="text-center space-y-2 p-6">
                <div className="w-11 h-11 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto">
                  <ImageIcon className="w-5 h-5 text-indigo-400" />
                </div>
                <p className="text-sm text-gray-300">Drag & drop icon or click to upload</p>
                <p className="text-xs text-gray-600">SVG, PNG, JPG supported</p>
              </div>
            )}
            <input type="file" accept="image/*" onChange={e => handleFile(e.target.files[0])} className="hidden" />
          </label>

          {file && (
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="text-xs text-gray-400 truncate flex-1">{file.name}</p>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => { setFile(null); setPreview(null) }}
                  className="px-3 py-1.5 rounded-xl border border-white/10 text-gray-500 hover:text-white text-xs transition-colors">
                  Clear
                </button>
                <button 
                  onClick={uploadTechStack} 
                  disabled={uploading || !name.trim()} 
                  className="relative group/u disabled:opacity-50"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-[#4f52c9] to-[#8644c5] rounded-xl opacity-60 blur group-hover/u:opacity-100 transition duration-300" />
                  <div className="relative flex items-center gap-2 px-4 py-1.5 bg-[#030014] rounded-xl border border-white/10">
                    {uploading ? <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Upload className="w-3.5 h-3.5 text-indigo-400" />}
                    <span className="text-xs text-gray-200">{uploading ? 'Uploading...' : 'Save'}</span>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : techStacks.length === 0 ? (
        <Card>
          <div className="p-16 text-center">
            <Boxes className="w-10 h-10 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No tech stack added yet.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
          {techStacks.map(stack => (
            <TechStackCard key={stack.id} stack={stack} onDelete={deleteTechStack} />
          ))}
        </div>
      )}
    </div>
  )
}
