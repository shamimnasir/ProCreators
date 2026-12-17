'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Slider } from '@/components/ui/slider'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { CreditCostBadge } from '@/components/CreditCostBadge'
import { useCredits } from '@/components/CreditBalance'
import {
  Wand2,
  Upload,
  Download,
  Image as ImageIcon,
  Palette,
  Layers,
  Trash2,
  Copy,
  RefreshCw,
  Lightbulb,
  Plus,
  X,
  Camera,
  Pencil,
  Combine,
  Play,
  User,
  ShoppingBag,
  Film,
  Smile,
  Target,
  ChevronRight,
  Check,
  Star,
  Heart,
  Loader2,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'

// ==================== UPSCALE SECTION COMPONENT ====================
function UpscaleSection({ onUpscaleComplete }) {
  const [imageFile, setImageFile] = useState(null)
  const [imageUrl, setImageUrl] = useState(null)
  const [imageInfo, setImageInfo] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [scale, setScale] = useState(2)
  const [method, setMethod] = useState('lanczos3')
  const [processedImageUrl, setProcessedImageUrl] = useState(null)
  const [processedInfo, setProcessedInfo] = useState(null)
  
  const fileInputRef = useRef(null)

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }
    setImageFile(file)
    setImageUrl(URL.createObjectURL(file))
    setProcessedImageUrl(null)
    setProcessedInfo(null)
    
    // Get image info
    const formData = new FormData()
    formData.append('action', 'info')
    formData.append('image', file)
    try {
      const res = await fetch('/api/image-tools', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.success) {
        setImageInfo(data)
      }
    } catch (e) { console.error(e) }
  }

  const handleUpscale = async () => {
    if (!imageFile) return
    setIsLoading(true)
    setProgress(0)
    try {
      const formData = new FormData()
      formData.append('action', 'upscale')
      formData.append('image', imageFile)
      formData.append('scale', scale.toString())
      formData.append('method', method)
      
      const interval = setInterval(() => setProgress(p => Math.min(p + 10, 90)), 500)
      const res = await fetch('/api/image-tools', { method: 'POST', body: formData })
      clearInterval(interval)
      setProgress(100)
      
      const data = await res.json()
      if (data.success) {
        setProcessedImageUrl(data.imageUrl)
        setProcessedInfo(data)
        toast.success(data.message)
      } else {
        toast.error(data.error)
      }
    } catch (e) {
      toast.error(e.message)
    } finally {
      setIsLoading(false)
      setProgress(0)
    }
  }

  const downloadImage = () => {
    if (!processedImageUrl) return
    const link = document.createElement('a')
    link.href = processedImageUrl
    link.download = `upscaled-${scale}x-${Date.now()}.png`
    link.click()
  }

  return (
    <div className="space-y-6">
      {/* Upload */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          imageFile ? 'border-green-500 bg-green-50 dark:bg-green-950/20' : 'border-muted-foreground/25 hover:border-green-300'
        }`}
      >
        {imageFile ? (
          <div className="flex items-center justify-center gap-4">
            <img src={imageUrl} alt="Preview" className="h-16 w-16 object-cover rounded-lg" />
            <div className="text-left">
              <p className="font-medium">{imageFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {imageInfo ? `${imageInfo.width}x${imageInfo.height} • ${formatBytes(imageInfo.fileSize)}` : 'Loading...'}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setImageFile(null); setImageUrl(null); setProcessedImageUrl(null); }}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
            <p className="font-medium">Upload image to upscale</p>
            <p className="text-xs text-muted-foreground">PNG, JPG, WebP</p>
          </>
        )}
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
      </div>

      {imageFile && (
        <>
          {/* Scale Selection */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">Scale Factor</Label>
            <div className="grid grid-cols-4 gap-2">
              {[1.5, 2, 3, 4].map((s) => (
                <button
                  key={s}
                  onClick={() => setScale(s)}
                  className={`p-3 rounded-lg border-2 text-center transition-all ${
                    scale === s ? 'border-green-500 bg-green-50 dark:bg-green-950/30' : 'border-border hover:border-green-300'
                  }`}
                >
                  <span className="text-lg font-bold">{s}x</span>
                  {imageInfo && (
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {Math.round(imageInfo.width * s)}x{Math.round(imageInfo.height * s)}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Method Selection */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Quality Method</Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="lanczos3">Lanczos3 (Best Quality)</SelectItem>
                <SelectItem value="lanczos2">Lanczos2 (High Quality)</SelectItem>
                <SelectItem value="mitchell">Mitchell (Balanced)</SelectItem>
                <SelectItem value="cubic">Cubic (Fast)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Upscale Button */}
          <Button onClick={handleUpscale} disabled={isLoading} className="w-full h-12 bg-green-600 hover:bg-green-700">
            {isLoading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...</> : <><ArrowUpRight className="h-4 w-4 mr-2" /> Upscale to {scale}x</>}
          </Button>
          {isLoading && <Progress value={progress} className="h-2" />}
        </>
      )}

      {/* Result */}
      {processedImageUrl && (
        <div className="p-4 bg-muted/50 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-medium text-green-600 flex items-center gap-2">
              <Check className="h-4 w-4" /> Upscaled Successfully
            </span>
            {processedInfo && (
              <span className="text-xs text-muted-foreground">
                {processedInfo.originalWidth}x{processedInfo.originalHeight} → {processedInfo.newWidth}x{processedInfo.newHeight}
              </span>
            )}
          </div>
          <img src={processedImageUrl} alt="Upscaled" className="w-full rounded-lg" />
          <div className="flex gap-2">
            <Button onClick={downloadImage} className="flex-1 bg-green-600 hover:bg-green-700">
              <Download className="h-4 w-4 mr-2" /> Download
            </Button>
            <Button variant="outline" onClick={() => onUpscaleComplete(processedImageUrl)}>
              Use →
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// ==================== COMPRESS SECTION COMPONENT ====================
function CompressSection({ onCompressComplete }) {
  const [imageFile, setImageFile] = useState(null)
  const [imageUrl, setImageUrl] = useState(null)
  const [imageInfo, setImageInfo] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [quality, setQuality] = useState(80)
  const [format, setFormat] = useState('jpeg')
  const [maxWidth, setMaxWidth] = useState(0)
  const [processedImageUrl, setProcessedImageUrl] = useState(null)
  const [processedInfo, setProcessedInfo] = useState(null)
  
  const fileInputRef = useRef(null)

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }
    setImageFile(file)
    setImageUrl(URL.createObjectURL(file))
    setProcessedImageUrl(null)
    setProcessedInfo(null)
    
    // Get image info
    const formData = new FormData()
    formData.append('action', 'info')
    formData.append('image', file)
    try {
      const res = await fetch('/api/image-tools', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.success) {
        setImageInfo(data)
      }
    } catch (e) { console.error(e) }
  }

  const handleCompress = async () => {
    if (!imageFile) return
    setIsLoading(true)
    setProgress(0)
    try {
      const formData = new FormData()
      formData.append('action', 'compress')
      formData.append('image', imageFile)
      formData.append('quality', quality.toString())
      formData.append('format', format)
      if (maxWidth > 0) formData.append('maxWidth', maxWidth.toString())
      
      const interval = setInterval(() => setProgress(p => Math.min(p + 10, 90)), 500)
      const res = await fetch('/api/image-tools', { method: 'POST', body: formData })
      clearInterval(interval)
      setProgress(100)
      
      const data = await res.json()
      if (data.success) {
        setProcessedImageUrl(data.imageUrl)
        setProcessedInfo(data)
        toast.success(data.message)
      } else {
        toast.error(data.error)
      }
    } catch (e) {
      toast.error(e.message)
    } finally {
      setIsLoading(false)
      setProgress(0)
    }
  }

  const downloadImage = () => {
    if (!processedImageUrl) return
    const link = document.createElement('a')
    link.href = processedImageUrl
    link.download = `compressed-${quality}q-${Date.now()}.${format}`
    link.click()
  }

  return (
    <div className="space-y-6">
      {/* Upload */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          imageFile ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20' : 'border-muted-foreground/25 hover:border-blue-300'
        }`}
      >
        {imageFile ? (
          <div className="flex items-center justify-center gap-4">
            <img src={imageUrl} alt="Preview" className="h-16 w-16 object-cover rounded-lg" />
            <div className="text-left">
              <p className="font-medium">{imageFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {imageInfo ? `${imageInfo.width}x${imageInfo.height} • ${formatBytes(imageInfo.fileSize)}` : 'Loading...'}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setImageFile(null); setImageUrl(null); setProcessedImageUrl(null); }}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
            <p className="font-medium">Upload image to compress</p>
            <p className="text-xs text-muted-foreground">PNG, JPG, WebP</p>
          </>
        )}
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
      </div>

      {imageFile && (
        <>
          {/* Quality Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-sm font-semibold">Quality: {quality}%</Label>
              <span className="text-xs text-muted-foreground">
                {quality < 50 ? 'Small file' : quality < 80 ? 'Balanced' : 'High quality'}
              </span>
            </div>
            <Slider value={[quality]} onValueChange={([v]) => setQuality(v)} min={10} max={100} step={5} />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Smallest</span>
              <span>Best Quality</span>
            </div>
          </div>

          {/* Format Selection */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">Output Format</Label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'jpeg', name: 'JPEG', desc: 'Smallest' },
                { id: 'png', name: 'PNG', desc: 'Lossless' },
                { id: 'webp', name: 'WebP', desc: 'Modern' },
                { id: 'avif', name: 'AVIF', desc: 'Best' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFormat(f.id)}
                  className={`p-2 rounded-lg border-2 text-center transition-all ${
                    format === f.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-border hover:border-blue-300'
                  }`}
                >
                  <span className="text-sm font-bold">{f.name}</span>
                  <p className="text-[10px] text-muted-foreground">{f.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Resize Option */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Max Width (optional)</Label>
            <div className="grid grid-cols-5 gap-2">
              {[0, 800, 1200, 1920, 2560].map((w) => (
                <button
                  key={w}
                  onClick={() => setMaxWidth(w)}
                  className={`p-2 rounded-lg border-2 text-center transition-all text-xs ${
                    maxWidth === w ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-border hover:border-blue-300'
                  }`}
                >
                  {w === 0 ? 'Original' : `${w}px`}
                </button>
              ))}
            </div>
          </div>

          {/* Compress Button */}
          <Button onClick={handleCompress} disabled={isLoading} className="w-full h-12 bg-blue-600 hover:bg-blue-700">
            {isLoading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...</> : <><ArrowDownRight className="h-4 w-4 mr-2" /> Compress Image</>}
          </Button>
          {isLoading && <Progress value={progress} className="h-2" />}
        </>
      )}

      {/* Result */}
      {processedImageUrl && (
        <div className="p-4 bg-muted/50 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-medium text-blue-600 flex items-center gap-2">
              <Check className="h-4 w-4" /> Compressed Successfully
            </span>
            {processedInfo && (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                -{processedInfo.savedPercent}% smaller
              </Badge>
            )}
          </div>
          {processedInfo && (
            <div className="text-xs text-muted-foreground">
              {formatBytes(processedInfo.originalSize)} → {formatBytes(processedInfo.compressedSize)}
              {processedInfo.newWidth !== processedInfo.originalWidth && (
                <span> • {processedInfo.originalWidth}x{processedInfo.originalHeight} → {processedInfo.newWidth}x{processedInfo.newHeight}</span>
              )}
            </div>
          )}
          <img src={processedImageUrl} alt="Compressed" className="w-full rounded-lg" />
          <div className="flex gap-2">
            <Button onClick={downloadImage} className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Download className="h-4 w-4 mr-2" /> Download
            </Button>
            <Button variant="outline" onClick={() => onCompressComplete(processedImageUrl)}>
              Use →
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// Style presets with detailed info - Combined with Quick Actions
const STYLE_PRESETS = [
  // Quick Templates (Popular Use Cases)
  { id: 'product-photo', name: 'Product Photo', icon: '📦', description: 'E-commerce ready product shots', category: 'template', prompt: 'Professional product photography, clean white background, soft studio lighting, e-commerce ready' },
  { id: 'headshot', name: 'AI Headshot', icon: '👔', description: 'Professional corporate portraits', category: 'template', prompt: 'Professional corporate headshot, neutral gray background, soft lighting, LinkedIn ready' },
  { id: 'logo-design', name: 'Logo Design', icon: '🎯', description: 'Clean, scalable logo designs', category: 'template', prompt: 'Modern minimalist logo design, clean lines, scalable vector style, no text' },
  { id: 'avatar', name: 'AI Avatar', icon: '🎭', description: 'Stylized cartoon avatars', category: 'template', prompt: 'Stylized cartoon avatar, friendly expression, colorful gradient background' },
  { id: 'social-post', name: 'Social Post', icon: '📱', description: 'Instagram-worthy images', category: 'template', prompt: 'Instagram-worthy photo, aesthetic composition, trending style, warm golden hour lighting' },
  { id: 'banner', name: 'Banner', icon: '🖼️', description: 'Social media banners', category: 'template', prompt: 'Professional social media banner, clean design, modern typography placeholder area, gradient background' },
  // Style Presets
  { id: 'none', name: 'No Style', icon: '✨', description: 'Use your prompt as-is', category: 'style' },
  { id: 'realistic', name: 'Realistic', icon: '📸', description: 'Photorealistic, natural lighting', category: 'style' },
  { id: 'portrait', name: 'Portrait', icon: '👤', description: 'Professional headshots', category: 'style' },
  { id: 'cinematic', name: 'Cinematic', icon: '🎬', description: 'Movie poster style, dramatic', category: 'style' },
  { id: 'minimalist', name: 'Minimalist', icon: '⬜', description: 'Clean, simple, white space', category: 'style' },
  { id: 'vintage', name: 'Vintage', icon: '📷', description: 'Retro, film grain, warm tones', category: 'style' },
  { id: '3d', name: '3D Render', icon: '🎮', description: 'High quality 3D graphics', category: 'style' },
  { id: 'illustration', name: 'Illustration', icon: '🎨', description: 'Digital art, vibrant colors', category: 'style' },
  { id: 'watercolor', name: 'Watercolor', icon: '🖌️', description: 'Soft, artistic painting', category: 'style' },
  { id: 'pixel-art', name: 'Pixel Art', icon: '👾', description: '16-bit retro game style', category: 'style' },
  { id: 'comic', name: 'Comic', icon: '💥', description: 'Bold lines, high contrast', category: 'style' },
  { id: 'infographic', name: 'Infographic', icon: '📊', description: 'Data visualization', category: 'style' },
]

// Aspect ratio options
const ASPECT_RATIOS = [
  { id: '1:1', name: 'Square', icon: '⬜', use: 'Instagram, Profile' },
  { id: '16:9', name: 'Landscape', icon: '🖼️', use: 'YouTube, Desktop' },
  { id: '9:16', name: 'Portrait', icon: '📱', use: 'Stories, Reels, TikTok' },
  { id: '4:3', name: 'Standard', icon: '🖥️', use: 'Presentations' },
  { id: '3:4', name: 'Portrait 3:4', icon: '📋', use: 'Pinterest' },
  { id: '1.91:1', name: 'LinkedIn', icon: '💼', use: 'LinkedIn, Facebook Ads' },
]

// Prompt suggestions by use case
const PROMPT_LIBRARY = {
  product: [
    'Luxury skincare bottle on marble surface, soft diffused lighting, premium feel',
    'Wireless earbuds floating on gradient background, tech product photography',
    'Handmade jewelry on velvet cloth, macro shot, bokeh background',
    'Coffee mug with steam, cozy morning setting, lifestyle product shot',
  ],
  portrait: [
    'Professional business headshot, confident expression, studio lighting',
    'Creative portrait with colorful gel lights, artistic composition',
    'Natural outdoor portrait, golden hour, shallow depth of field',
    'Executive portrait, power pose, corporate environment',
  ],
  creative: [
    'Surreal floating islands in the sky, fantasy art, magical atmosphere',
    'Cyberpunk city at night, neon lights, rain reflections',
    'Enchanted forest with glowing mushrooms, fairy tale aesthetic',
    'Abstract geometric patterns, vibrant gradients, modern art',
  ],
  design: [
    'Modern tech company logo, clean typography, blue and white',
    'Vintage coffee shop logo, hand-drawn style, warm colors',
    'Minimalist app icon, flat design, single color',
    'Luxury brand logo, gold accents, elegant serif font',
  ],
}

// Edit suggestions
const EDIT_SUGGESTIONS = [
  { text: 'Remove background', icon: '✂️' },
  { text: 'Change to sunset lighting', icon: '🌅' },
  { text: 'Make it more vibrant', icon: '🌈' },
  { text: 'Add bokeh effect', icon: '✨' },
  { text: 'Convert to black and white', icon: '🖤' },
  { text: 'Change background to city', icon: '🌆' },
  { text: 'Make it look vintage', icon: '📷' },
  { text: 'Add soft glow effect', icon: '💫' },
]

// Language detection for non-Latin scripts
const detectLanguage = (text) => {
  if (!text) return { hasNonLatin: false, languages: [], primaryLanguage: 'English' }
  
  // Bengali Unicode range: \u0980-\u09FF
  const bengaliRegex = /[\u0980-\u09FF]/
  // Hindi/Devanagari Unicode range: \u0900-\u097F
  const hindiRegex = /[\u0900-\u097F]/
  // Arabic Unicode range: \u0600-\u06FF
  const arabicRegex = /[\u0600-\u06FF]/
  // Chinese Unicode range
  const chineseRegex = /[\u4e00-\u9fff]/
  // Japanese Unicode ranges (Hiragana, Katakana)
  const japaneseRegex = /[\u3040-\u309f\u30a0-\u30ff]/
  // Korean Unicode range
  const koreanRegex = /[\uac00-\ud7af\u1100-\u11ff]/
  // Thai Unicode range
  const thaiRegex = /[\u0e00-\u0e7f]/
  
  const detectedLanguages = []
  
  if (bengaliRegex.test(text)) detectedLanguages.push('Bengali')
  if (hindiRegex.test(text)) detectedLanguages.push('Hindi')
  if (arabicRegex.test(text)) detectedLanguages.push('Arabic')
  if (chineseRegex.test(text)) detectedLanguages.push('Chinese')
  if (japaneseRegex.test(text)) detectedLanguages.push('Japanese')
  if (koreanRegex.test(text)) detectedLanguages.push('Korean')
  if (thaiRegex.test(text)) detectedLanguages.push('Thai')
  
  return {
    hasNonLatin: detectedLanguages.length > 0,
    languages: detectedLanguages,
    primaryLanguage: detectedLanguages[0] || 'English'
  }
}

// Generate language-aware prompt enhancement
const enhancePromptForLanguage = (originalPrompt) => {
  const langInfo = detectLanguage(originalPrompt)
  
  if (!langInfo.hasNonLatin) return originalPrompt
  
  // Add language-specific instructions
  let enhancedPrompt = originalPrompt
  
  const langWarning = `
IMPORTANT: The prompt contains ${langInfo.primaryLanguage} text. DO NOT attempt to render ${langInfo.primaryLanguage} script directly in the image as it will appear garbled. Instead:
- Focus on visual representation of the concept
- Use imagery, icons, and visual metaphors
- If text is absolutely needed, use simple English words only
- Create clean areas where text can be overlaid later

VISUAL CONCEPT: `
  
  enhancedPrompt = langWarning + enhancedPrompt
  
  return enhancedPrompt
}

export default function ImageEditorPage() {
  const [activeTab, setActiveTab] = useState('generate')
  const [isLoading, setIsLoading] = useState(false)
  
  // Generation state
  const [prompt, setPrompt] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('none')
  const [selectedModel, setSelectedModel] = useState('nano-banana')
  const [aspectRatio, setAspectRatio] = useState('1:1')
  const [showAllStyles, setShowAllStyles] = useState(false)
  
  // Edit state
  const [editPrompt, setEditPrompt] = useState('')
  const [uploadedImage, setUploadedImage] = useState(null)
  
  // Fusion state
  const [fusionImages, setFusionImages] = useState([])
  const [fusionPrompt, setFusionPrompt] = useState('')
  
  // Output state
  const [generatedImage, setGeneratedImage] = useState(null)
  const [imageHistory, setImageHistory] = useState([])
  const [isFavorite, setIsFavorite] = useState(false)
  
  const fileInputRef = useRef(null)
  const fusionInputRef = useRef(null)
  const { checkAndDeduct, refund, complete } = useCredits()

  // Handle image generation
  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt')
      return
    }
    
    // Deduct credits first
    const creditResult = await checkAndDeduct('image-editor')
    if (!creditResult.success) {
      toast.error(creditResult.error || 'Insufficient credits')
      return
    }
    
    setIsLoading(true)
    try {
      // Enhance prompt for language support
      const enhancedPrompt = enhancePromptForLanguage(prompt.trim())
      
      const response = await fetch('/api/image-editor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate',
          prompt: enhancedPrompt,
          model: selectedModel,
          style: selectedStyle,
          aspectRatio
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        await complete(creditResult.transactionId)
        setGeneratedImage(data.imageUrl)
        setImageHistory(prev => [
          { id: Date.now(), url: data.imageUrl, prompt, type: 'generated', style: selectedStyle },
          ...prev.slice(0, 19)
        ])
        if (data.savedToLibrary) {
          toast.success(`Image generated and saved! (${creditResult.cost} credits)`)
        } else {
          toast.success(`Image generated! (${creditResult.cost} credits)`)
        }
      } else {
        await refund(creditResult.transactionId, data.error)
        toast.error(data.error || 'Failed to generate image (credits refunded)')
      }
    } catch (error) {
      await refund(creditResult.transactionId, error.message)
      console.error('Generation error:', error)
      toast.error('Failed to generate image (credits refunded)')
    } finally {
      setIsLoading(false)
    }
  }

  // Handle image editing
  const handleEdit = async () => {
    if (!uploadedImage) {
      toast.error('Please upload an image first')
      return
    }
    if (!editPrompt.trim()) {
      toast.error('Please enter edit instructions')
      return
    }
    
    setIsLoading(true)
    try {
      // Enhance edit prompt for language support
      const enhancedEditPrompt = enhancePromptForLanguage(editPrompt.trim())
      
      const response = await fetch('/api/image-editor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit',
          imageBase64: uploadedImage,
          editPrompt: enhancedEditPrompt,
          model: selectedModel,
          mimeType: 'image/png'
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        setGeneratedImage(data.imageUrl)
        setImageHistory(prev => [
          { id: Date.now(), url: data.imageUrl, prompt: editPrompt, type: 'edited' },
          ...prev.slice(0, 19)
        ])
        if (data.savedToLibrary) {
          toast.success('Image edited and saved to Library!')
        } else {
          toast.success('Image edited successfully!')
        }
      } else {
        toast.error(data.error || 'Failed to edit image')
      }
    } catch (error) {
      console.error('Edit error:', error)
      toast.error('Failed to edit image')
    } finally {
      setIsLoading(false)
    }
  }

  // Handle image fusion
  const handleFuse = async () => {
    if (fusionImages.length < 2) {
      toast.error('Please upload at least 2 images')
      return
    }
    if (!fusionPrompt.trim()) {
      toast.error('Please enter fusion instructions')
      return
    }
    
    setIsLoading(true)
    try {
      const images = fusionImages.map(img => ({
        data: img.data,
        mimeType: img.mimeType || 'image/png'
      }))
      
      // Enhance fusion prompt for language support
      const enhancedFusionPrompt = enhancePromptForLanguage(fusionPrompt.trim())
      
      const response = await fetch('/api/image-editor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'fuse',
          images,
          fusionPrompt: enhancedFusionPrompt,
          model: 'nano-banana-pro'
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        setGeneratedImage(data.imageUrl)
        setImageHistory(prev => [
          { id: Date.now(), url: data.imageUrl, prompt: fusionPrompt, type: 'fused' },
          ...prev.slice(0, 19)
        ])
        if (data.savedToLibrary) {
          toast.success('Images fused and saved to Library!')
        } else {
          toast.success('Images fused successfully!')
        }
      } else {
        toast.error(data.error || 'Failed to fuse images')
      }
    } catch (error) {
      console.error('Fusion error:', error)
      toast.error('Failed to fuse images')
    } finally {
      setIsLoading(false)
    }
  }

  // File upload handlers
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }
    const reader = new FileReader()
    reader.onload = (event) => setUploadedImage(event.target.result)
    reader.readAsDataURL(file)
  }

  const handleFusionUpload = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    if (fusionImages.length + files.length > 14) {
      toast.error('Maximum 14 images allowed')
      return
    }
    files.forEach(file => {
      if (!file.type.startsWith('image/')) return
      const reader = new FileReader()
      reader.onload = (event) => {
        setFusionImages(prev => [
          ...prev,
          { id: Date.now() + Math.random(), data: event.target.result, mimeType: file.type }
        ])
      }
      reader.readAsDataURL(file)
    })
  }

  // Utility functions
  const removeFusionImage = (id) => setFusionImages(prev => prev.filter(img => img.id !== id))
  
  const downloadImage = () => {
    if (!generatedImage) return
    const link = document.createElement('a')
    link.href = generatedImage
    link.download = `ai-image-${Date.now()}.png`
    link.click()
    toast.success('Image downloaded!')
  }

  const copyImage = async () => {
    if (!generatedImage) return
    try {
      const response = await fetch(generatedImage)
      const blob = await response.blob()
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
      toast.success('Image copied to clipboard!')
    } catch (error) {
      toast.error('Failed to copy image')
    }
  }

  const useForEditing = () => {
    if (!generatedImage) return
    setUploadedImage(generatedImage)
    setActiveTab('edit')
    toast.info('Image loaded for editing')
  }

  const applyPromptSuggestion = (suggestion) => {
    setPrompt(suggestion)
    toast.success('Prompt applied!')
  }

  return (
    <div className="space-y-6">
      {/* Hero Header - Simplified */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 p-6 text-white">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Camera className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">AI Image Studio</h1>
                <p className="text-white/80 text-sm">Create, edit & transform images with Nano Banana AI</p>
              </div>
            </div>
            
            {/* Model Selector */}
            <div className="hidden md:flex gap-2 bg-white/10 backdrop-blur rounded-xl p-1">
              <button
                onClick={() => setSelectedModel('nano-banana')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedModel === 'nano-banana' ? 'bg-white text-sunrise-600' : 'hover:bg-white/10'
                }`}
              >
                <Play className="h-4 w-4 inline mr-1" />
                Fast
              </button>
              <button
                onClick={() => setSelectedModel('nano-banana-pro')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedModel === 'nano-banana-pro' ? 'bg-white text-sunrise-600' : 'hover:bg-white/10'
                }`}
              >
                <Play className="h-4 w-4 inline mr-1" />
                Pro HD
              </button>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Left Panel - Controls (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Main Tabs */}
          <Card className="overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <div className="border-b bg-muted/30">
                <TabsList className="w-full justify-start rounded-none border-0 bg-transparent h-auto p-0 flex-wrap">
                  <TabsTrigger 
                    value="generate" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-4"
                  >
                    <Wand2 className="h-4 w-4 mr-2" />
                    Generate
                  </TabsTrigger>
                  <TabsTrigger 
                    value="edit" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-4"
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit
                  </TabsTrigger>
                  <TabsTrigger 
                    value="fuse" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-4"
                  >
                    <Combine className="h-4 w-4 mr-2" />
                    Fuse
                  </TabsTrigger>
                  <TabsTrigger 
                    value="upscale" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-4"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Upscale
                  </TabsTrigger>
                  <TabsTrigger 
                    value="compress" 
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-4"
                  >
                    <Layers className="h-4 w-4 mr-2" />
                    Compress
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <CardContent className="p-6">
                {/* Generate Tab */}
                <TabsContent value="generate" className="mt-0 space-y-6">
                  {/* Prompt Input */}
                  <div>
                    <Label className="text-base font-semibold mb-2 block">Describe your image</Label>
                    <Textarea
                      placeholder="A professional product photo of wireless earbuds on a marble surface, soft studio lighting, clean white background..."
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="min-h-[120px] text-base resize-none"
                    />
                    <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                      <span>Be specific for better results</span>
                      <span>{prompt.length} characters</span>
                    </div>
                  </div>
                  
                  {/* Templates & Styles - Unified Section */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-base font-semibold">Templates & Styles</Label>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setShowAllStyles(!showAllStyles)}
                        className="text-xs"
                      >
                        {showAllStyles ? 'Show Less' : 'Show All'}
                        <ChevronRight className={`h-3 w-3 ml-1 transition-transform ${showAllStyles ? 'rotate-90' : ''}`} />
                      </Button>
                    </div>
                    
                    {/* Quick Templates - Always Show */}
                    <div className="mb-4">
                      <p className="text-xs text-muted-foreground mb-2 font-medium">🚀 Quick Templates</p>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {STYLE_PRESETS.filter(s => s.category === 'template').map((style) => (
                          <button
                            key={style.id}
                            onClick={() => {
                              setSelectedStyle(style.id)
                              if (style.prompt) {
                                setPrompt(style.prompt)
                                toast.success(`${style.name} template applied!`)
                              }
                            }}
                            className={`p-3 rounded-xl border-2 text-center transition-all hover:scale-105 ${
                              selectedStyle === style.id 
                                ? 'border-sunrise-500 bg-sunrise-50 dark:bg-sunrise-950/30 shadow-lg shadow-sunrise-500/20' 
                                : 'border-border hover:border-sunrise-300 bg-gradient-to-b from-sunrise-50/50 to-transparent dark:from-sunrise-950/20'
                            }`}
                            title={style.description}
                          >
                            <span className="text-2xl block mb-1">{style.icon}</span>
                            <span className="text-[10px] font-medium truncate block">{style.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {/* Style Presets */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-2 font-medium">🎨 Style Presets</p>
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                        {(showAllStyles 
                          ? STYLE_PRESETS.filter(s => s.category === 'style')
                          : STYLE_PRESETS.filter(s => s.category === 'style').slice(0, 6)
                        ).map((style) => (
                          <button
                            key={style.id}
                            onClick={() => setSelectedStyle(style.id)}
                            className={`p-2.5 rounded-xl border-2 text-center transition-all hover:scale-105 ${
                              selectedStyle === style.id 
                                ? 'border-primary bg-primary/10 shadow-lg shadow-primary/20' 
                                : 'border-border hover:border-primary/50'
                            }`}
                            title={style.description}
                          >
                            <span className="text-xl block mb-0.5">{style.icon}</span>
                            <span className="text-[9px] font-medium truncate block">{style.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Aspect Ratio */}
                  <div>
                    <Label className="text-base font-semibold mb-3 block">Aspect Ratio</Label>
                    <div className="flex gap-2 flex-wrap">
                      {ASPECT_RATIOS.map((ar) => (
                        <button
                          key={ar.id}
                          onClick={() => setAspectRatio(ar.id)}
                          className={`px-4 py-2 rounded-lg border-2 transition-all flex items-center gap-2 ${
                            aspectRatio === ar.id 
                              ? 'border-primary bg-primary/10' 
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <span>{ar.icon}</span>
                          <span className="text-sm font-medium">{ar.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Prompt Suggestions */}
                  <div>
                    <Label className="text-sm font-medium mb-2 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-yellow-500" />
                      Need inspiration?
                    </Label>
                    <ScrollArea className="w-full">
                      <div className="flex gap-2 pb-2">
                        {PROMPT_LIBRARY.product.slice(0, 3).map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => applyPromptSuggestion(suggestion)}
                            className="shrink-0 px-3 py-2 bg-muted rounded-lg text-xs text-left hover:bg-muted/80 transition-colors max-w-[200px]"
                          >
                            {suggestion.slice(0, 60)}...
                          </button>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <CreditCostBadge toolId="image-editor" />
                    <Button 
                      onClick={handleGenerate} 
                      disabled={isLoading || !prompt.trim()}
                      className="flex-1 h-12 text-lg"
                      size="lg"
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-5 w-5 mr-2" />
                          Generate Image
                        </>
                      )}
                    </Button>
                  </div>
                </TabsContent>
                
                {/* Edit Tab */}
                <TabsContent value="edit" className="mt-0 space-y-6">
                  {/* Upload Area */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                      uploadedImage 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:border-primary/50 hover:bg-muted/50'
                    }`}
                  >
                    {uploadedImage ? (
                      <div className="relative inline-block">
                        <img 
                          src={uploadedImage} 
                          alt="Uploaded" 
                          className="max-h-48 rounded-lg shadow-lg"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-8 w-8 rounded-full"
                          onClick={(e) => {
                            e.stopPropagation()
                            setUploadedImage(null)
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="py-4">
                        <div className="w-16 h-16 mx-auto bg-muted rounded-2xl flex items-center justify-center mb-4">
                          <Upload className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-lg font-medium">Upload an image to edit</p>
                        <p className="text-sm text-muted-foreground mt-1">PNG, JPG, WebP supported</p>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                  
                  <div>
                    <Label className="text-base font-semibold mb-2 block">Edit Instructions</Label>
                    <Textarea
                      placeholder="Remove the background and replace with a sunset sky..."
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      className="min-h-[100px] resize-none"
                    />
                  </div>
                  
                  {/* Quick Edit Buttons */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Quick Edits</Label>
                    <div className="flex flex-wrap gap-2">
                      {EDIT_SUGGESTIONS.map((suggestion, idx) => (
                        <Button
                          key={idx}
                          variant="outline"
                          size="sm"
                          onClick={() => setEditPrompt(suggestion.text)}
                          className="text-xs"
                        >
                          <span className="mr-1">{suggestion.icon}</span>
                          {suggestion.text}
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  <Button 
                    onClick={handleEdit} 
                    disabled={isLoading || !uploadedImage || !editPrompt.trim()}
                    className="w-full h-12 text-lg"
                    size="lg"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                        Editing...
                      </>
                    ) : (
                      <>
                        <Pencil className="h-5 w-5 mr-2" />
                        Apply Edit
                      </>
                    )}
                  </Button>
                </TabsContent>
                
                {/* Fuse Tab */}
                <TabsContent value="fuse" className="mt-0 space-y-6">
                  <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 dark:from-violet-950/30 dark:to-fuchsia-950/30 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-violet-500 text-white rounded-lg">
                        <Combine className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-violet-800 dark:text-violet-200">Multi-Image Fusion</p>
                        <p className="text-xs text-violet-600 dark:text-violet-300">
                          Upload 2-14 images and describe how to combine them
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Fusion Images Grid */}
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                    {fusionImages.map((img) => (
                      <div key={img.id} className="relative aspect-square group">
                        <img 
                          src={img.data} 
                          alt="Fusion" 
                          className="w-full h-full object-cover rounded-xl"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute -top-1 -right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeFusionImage(img.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    
                    {fusionImages.length < 14 && (
                      <button
                        onClick={() => fusionInputRef.current?.click()}
                        className="aspect-square border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center hover:border-primary/50 hover:bg-muted/50 transition-all"
                      >
                        <Plus className="h-6 w-6 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground mt-1">Add</span>
                      </button>
                    )}
                  </div>
                  
                  <input
                    ref={fusionInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFusionUpload}
                    className="hidden"
                  />
                  
                  <div>
                    <Label className="text-base font-semibold mb-2 block">Fusion Instructions</Label>
                    <Textarea
                      placeholder="Combine these images into a seamless collage with a gradient transition..."
                      value={fusionPrompt}
                      onChange={(e) => setFusionPrompt(e.target.value)}
                      className="min-h-[100px] resize-none"
                    />
                  </div>
                  
                  <Button 
                    onClick={handleFuse} 
                    disabled={isLoading || fusionImages.length < 2 || !fusionPrompt.trim()}
                    className="w-full h-12 text-lg"
                    size="lg"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                        Fusing...
                      </>
                    ) : (
                      <>
                        <Combine className="h-5 w-5 mr-2" />
                        Fuse Images ({fusionImages.length}/14)
                      </>
                    )}
                  </Button>
                </TabsContent>
                
                {/* Upscale Tab */}
                <TabsContent value="upscale" className="mt-0 space-y-6">
                  <UpscaleSection onUpscaleComplete={(url) => {
                    setGeneratedImage(url)
                    toast.success('Image upscaled successfully!')
                  }} />
                </TabsContent>
                
                {/* Compress Tab */}
                <TabsContent value="compress" className="mt-0 space-y-6">
                  <CompressSection onCompressComplete={(url) => {
                    setGeneratedImage(url)
                    toast.success('Image compressed successfully!')
                  }} />
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>

        {/* Right Panel - Output (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Generated Image Display */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Result
              </CardTitle>
              {generatedImage && (
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsFavorite(!isFavorite)}>
                    <Heart className={`h-4 w-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={downloadImage}>
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyImage}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={useForEditing}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {generatedImage ? (
                <div className="relative rounded-xl overflow-hidden bg-muted/30">
                  <img 
                    src={generatedImage} 
                    alt="Generated" 
                    className="w-full"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground bg-muted/30 rounded-xl">
                  <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mb-4">
                    <ImageIcon className="h-10 w-10 opacity-50" />
                  </div>
                  <p className="font-medium">Your image will appear here</p>
                  <p className="text-xs mt-1">Enter a prompt and click Generate</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* History */}
          {imageHistory.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Layers className="h-4 w-4" />
                    History
                  </span>
                  <Badge variant="secondary">{imageHistory.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-2">
                  {imageHistory.slice(0, 8).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setGeneratedImage(item.url)}
                      className="aspect-square rounded-lg overflow-hidden border-2 border-transparent hover:border-primary transition-all hover:scale-105"
                    >
                      <img 
                        src={item.url} 
                        alt={item.prompt} 
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips Card */}
          <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-amber-200 dark:border-amber-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2 text-amber-800 dark:text-amber-200">
                <Lightbulb className="h-4 w-4" />
                Pro Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-2 text-amber-700 dark:text-amber-300">
              <p>• <strong>Be specific</strong> about subjects, lighting, and composition</p>
              <p>• <strong>Use style presets</strong> for consistent results</p>
              <p>• <strong>For editing</strong>, use commands like remove, add, change</p>
              <p>• <strong>Pro model</strong> gives higher quality for detailed work</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
