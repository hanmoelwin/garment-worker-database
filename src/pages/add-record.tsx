import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { createRecord, uploadImage } from '@/lib/records'
import { GlassCard } from '@/components/ui/glass-card'
import { GlassInput } from '@/components/ui/glass-input'
import { GlassSelect } from '@/components/ui/glass-select'
import { GlassButton } from '@/components/ui/glass-button'
import { ArrowLeft, Upload, Camera } from 'lucide-react'
import { useEffect } from 'react'

const DEMO_MODE = !supabase?.auth

const MACHINES = [
  { value: 'lockstitch', label: 'Lockstitch Machine' },
  { value: 'overlock', label: 'Overlock Machine' },
  { value: 'flatlock', label: 'Flatlock Machine' },
  { value: 'buttonhole', label: 'Buttonhole Machine' },
  { value: 'button_attach', label: 'Button Attaching Machine' },
  { value: 'bartack', label: 'Bartack Machine' },
  { value: 'snap', label: 'Snap Fastener Machine' },
  { value: 'embroidery', label: 'Embroidery Machine' },
  { value: 'label', label: 'Label Sewing Machine' },
  { value: 'other', label: 'Other' },
]

const PLANNING_OPTIONS = [
  { value: 'cutting', label: 'Cutting' },
  { value: 'sewing', label: 'Sewing' },
  { value: 'finishing', label: 'Finishing' },
  { value: 'packing', label: 'Packing' },
  { value: 'quality', label: 'Quality Control' },
  { value: 'maintenance', label: 'Maintenance' },
]

export function AddRecordPage() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    planning: '',
    style_number: '',
    so_number: '',
    line_number: '',
    worker_id: '',
    worker_name: '',
    point: '',
    machine: '',
    machine_setup: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!authLoading && !user && !DEMO_MODE) navigate('/login')
  }, [user, authLoading])

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.planning) newErrors.planning = 'Planning is required'
    if (!formData.style_number) newErrors.style_number = 'Style number is required'
    if (!formData.so_number) newErrors.so_number = 'SO number is required'
    if (!formData.line_number) newErrors.line_number = 'Line number is required'
    if (!formData.worker_id) newErrors.worker_id = 'Worker ID is required'
    if (!formData.worker_name) newErrors.worker_name = 'Worker name is required'
    if (!formData.point) newErrors.point = 'Point is required'
    else if (isNaN(Number(formData.point))) newErrors.point = 'Point must be a number'
    if (!formData.machine) newErrors.machine = 'Machine is required'
    if (!formData.machine_setup) newErrors.machine_setup = 'Machine setup is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => setImagePreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate() || (!user && !DEMO_MODE)) return

    setLoading(true)

    if (DEMO_MODE) {
      setTimeout(() => navigate('/dashboard'), 500)
      return
    }

    try {
      let imageUrl: string | undefined
      if (imageFile) {
        imageUrl = await uploadImage(imageFile, user!.id)
      }

      await createRecord({
        planning: formData.planning,
        style_number: formData.style_number,
        so_number: formData.so_number,
        line_number: formData.line_number,
        worker_id: formData.worker_id,
        worker_name: formData.worker_name,
        point: Number(formData.point),
        machine: formData.machine,
        machine_setup: formData.machine_setup,
        image_url: imageUrl,
        user_id: user!.id,
      })

      navigate('/dashboard')
    } catch (err: any) {
      setErrors({ submit: err.message || 'Failed to save record' })
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 pb-20">
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="mb-6 animate-fade-in">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-purple-600 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 font-heading">Add Worker Record</h1>
          <p className="text-gray-500 mt-1">Fill in the details below to add a new worker experience record.</p>
        </div>

        <GlassCard className="p-6 lg:p-8 animate-slide-up">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Planning Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <GlassSelect
                  label="Planning"
                  placeholder="Select planning"
                  options={PLANNING_OPTIONS}
                  value={formData.planning}
                  onChange={(e) => updateField('planning', e.target.value)}
                  error={errors.planning}
                />
                <GlassInput
                  label="Style Number"
                  placeholder="e.g. STY-001"
                  value={formData.style_number}
                  onChange={(e) => updateField('style_number', e.target.value)}
                  error={errors.style_number}
                />
                <GlassInput
                  label="SO Number"
                  placeholder="e.g. SO-12345"
                  value={formData.so_number}
                  onChange={(e) => updateField('so_number', e.target.value)}
                  error={errors.so_number}
                />
                <GlassInput
                  label="Line Number"
                  placeholder="e.g. L-01"
                  value={formData.line_number}
                  onChange={(e) => updateField('line_number', e.target.value)}
                  error={errors.line_number}
                />
              </div>
            </div>

            <div className="border-t border-white/20 pt-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Worker Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <GlassInput
                  label="Worker ID"
                  placeholder="e.g. W-001"
                  value={formData.worker_id}
                  onChange={(e) => updateField('worker_id', e.target.value)}
                  error={errors.worker_id}
                />
                <GlassInput
                  label="Worker Name"
                  placeholder="Full name"
                  value={formData.worker_name}
                  onChange={(e) => updateField('worker_name', e.target.value)}
                  error={errors.worker_name}
                />
                <GlassInput
                  label="Point"
                  type="number"
                  placeholder="e.g. 85"
                  value={formData.point}
                  onChange={(e) => updateField('point', e.target.value)}
                  error={errors.point}
                />
              </div>
            </div>

            <div className="border-t border-white/20 pt-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Machine & Setup</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <GlassSelect
                  label="Machine"
                  placeholder="Select machine"
                  options={MACHINES}
                  value={formData.machine}
                  onChange={(e) => updateField('machine', e.target.value)}
                  error={errors.machine}
                />
                <GlassInput
                  label="Machine Setup"
                  placeholder="e.g. Setup details"
                  value={formData.machine_setup}
                  onChange={(e) => updateField('machine_setup', e.target.value)}
                  error={errors.machine_setup}
                />
              </div>
            </div>

            <div className="border-t border-white/20 pt-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Image (Optional)</h3>
              <div className="flex items-center gap-4">
                <label className="flex flex-col items-center justify-center w-32 h-32 rounded-xl border-2 border-dashed border-white/30 bg-white/10 backdrop-blur-sm cursor-pointer hover:bg-white/20 hover:border-purple-400/60 transition-all">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-gray-400">
                      <Camera className="w-8 h-8" />
                      <span className="text-xs">Upload</span>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
                {imagePreview && (
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(null) }}
                    className="text-sm text-gray-400 hover:text-red-500 transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {errors.submit && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-500 animate-fade-in">
                {errors.submit}
              </div>
            )}

            <div className="flex items-center gap-3 pt-4">
              <GlassButton type="submit" className="flex-1" loading={loading}>
                <Upload className="w-4 h-4" />
                Save Record
              </GlassButton>
              <GlassButton type="button" variant="secondary" className="flex-1" onClick={() => navigate('/dashboard')}>
                Cancel
              </GlassButton>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  )
}
