import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'
import { LogOut, FolderPlus, Folder, Loader2, Upload, FileText, Download, Trash2 } from 'lucide-react'
import HackerBackground from '../components/HackerBackground'

import SettingsModal from '../components/SettingsModal'
import ExcelPreviewModal from '../components/ExcelPreviewModal'

export default function Dashboard() {
    const navigate = useNavigate()
    const [categories, setCategories] = useState([])
    const [files, setFiles] = useState([])
    const [loadingInitial, setLoadingInitial] = useState(true)
    const [loadingFiles, setLoadingFiles] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState(null)
    const [newCategoryName, setNewCategoryName] = useState('')
    const [isCreatingCategory, setIsCreatingCategory] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [storageUsed, setStorageUsed] = useState(0)
    const [storageLimit, setStorageLimit] = useState(5 * 1024 * 1024)
    const [userEmail, setUserEmail] = useState('')
    const [userId, setUserId] = useState(null)
    const [userProfile, setUserProfile] = useState(null)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)
    // Excel Preview State
    const [previewFile, setPreviewFile] = useState(null)
    const [fileUrlForPreview, setFileUrlForPreview] = useState(null)

    const fileInputRef = useRef(null)

    useEffect(() => {
        fetchUserAndCategories()
    }, [])

    useEffect(() => {
        if (selectedCategory) {
            fetchFiles(selectedCategory.id)
        } else {
            setFiles([])
        }
    }, [selectedCategory])

    useEffect(() => {
        if (userId) fetchStorageUsage()
    }, [userId])

    const fetchUserAndCategories = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                setUserId(user.id)
                setUserEmail(user.email)
                setUserProfile(user) // Default to auth user, will merge with profile

                // Super User Check
                if (user.email === 'fsoyilov@gmail.com') {
                    setStorageLimit(null) // Unlimited
                }

                // Fetch Profile (Avatar)
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single()

                if (profile) {
                    setUserProfile({ ...user, ...profile })
                }

                // [CRITICAL FIX] Added .eq('user_id', user.id) to prevent seeing others' folders
                const { data, error } = await supabase
                    .from('categories')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: true })

                if (error) throw error
                setCategories(data)
                if (data.length > 0) setSelectedCategory(data[0])
            }
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoadingInitial(false)
        }
    }

    const fetchStorageUsage = async () => {
        try {
            const { data, error } = await supabase
                .from('files')
                .select('file_size')
                .eq('user_id', userId)

            if (error) throw error

            const totalUsed = data.reduce((acc, file) => acc + (file.file_size || 0), 0)
            setStorageUsed(totalUsed)
        } catch (error) {
            console.error('Error calculating storage:', error)
        }
    }

    const fetchFiles = async (categoryId) => {
        setLoadingFiles(true)
        try {
            const { data, error } = await supabase
                .from('files')
                .select('*')
                .eq('category_id', categoryId)
                .order('created_at', { ascending: false })

            if (error) throw error
            setFiles(data)
        } catch (error) {
            console.error('Error fetching files:', error)
        } finally {
            setLoadingFiles(false)
        }
    }

    const handleCreateCategory = async (e) => {
        e.preventDefault()
        if (!newCategoryName.trim() || !userId) return

        setIsCreatingCategory(true)
        try {
            const { data, error } = await supabase
                .from('categories')
                .insert([{ name: newCategoryName, user_id: userId }])
                .select()

            if (error) throw error

            setCategories([...categories, data[0]])
            setNewCategoryName('')
            setSelectedCategory(data[0])
        } catch (error) {
            console.error('Error creating category:', error)
            alert('Error creating category: ' + error.message)
        } finally {
            setIsCreatingCategory(false)
        }
    }

    const handleFileUpload = async (e) => {
        const file = e.target.files[0]
        if (!file || !selectedCategory || !userId) return

        setIsUploading(true)
        try {
            // Check Storage Quota
            if (storageLimit !== null && (storageUsed + file.size) > storageLimit) {
                throw new Error(`Storage quota exceeded! You have ${(storageLimit / 1024 / 1024).toFixed(0)}MB limit.`)
            }

            // 1. Upload to Supabase Storage
            const fileName = `${Math.random().toString(36).substring(2)}_${file.name}`.replace(/\s/g, '_')
            const filePath = `${userId}/${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('files')
                .upload(filePath, file)

            if (uploadError) throw uploadError

            // 2. Save metadata to DB
            const { data, error: dbError } = await supabase
                .from('files')
                .insert([{
                    user_id: userId,
                    category_id: selectedCategory.id,
                    file_name: file.name,
                    file_url: filePath,
                    file_size: file.size,
                    file_type: file.type
                }])
                .select()

            if (dbError) throw dbError

            setFiles([data[0], ...files])
            fetchStorageUsage() // Update usage
        } catch (error) {
            console.error('Error uploading file:', error)
            alert('Error uploading file: ' + error.message)
        } finally {
            setIsUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    const handlePreview = async (file) => {
        try {
            // Get a signed URL valid for 1 hour to read the file
            const { data, error } = await supabase.storage
                .from('files')
                .createSignedUrl(file.file_url, 3600)

            if (error) throw error

            setFileUrlForPreview(data.signedUrl)
            setPreviewFile(file)
        } catch (error) {
            console.error('Preview error:', error)
            alert('Could not prepare file for preview.')
        }
    }

    const isExcelFile = (fileName) => {
        return /\.(xlsx|xls|csv)$/i.test(fileName)
    }

    const handleDownload = async (file) => {
        try {
            const { data, error } = await supabase.storage
                .from('files')
                .createSignedUrl(file.file_url, 60)

            if (error) throw error
            window.open(data.signedUrl, '_blank')
        } catch (error) {
            console.error('Error downloading file:', error)
            alert('Error downloading file')
        }
    }

    const handleDeleteFile = async (file) => {
        if (!confirm('Are you sure you want to delete this file?')) return

        try {
            const { error: storageError } = await supabase.storage
                .from('files')
                .remove([file.file_url])

            if (storageError) throw storageError

            const { error: dbError } = await supabase
                .from('files')
                .delete()
                .eq('id', file.id)

            if (dbError) throw dbError

            setFiles(files.filter(f => f.id !== file.id))
            fetchStorageUsage()
        } catch (error) {
            console.error('Error deleting file:', error)
            alert('Error deleting file')
        }
    }

    const handleDeleteCategory = async (e, category) => {
        e.stopPropagation()
        if (!confirm(`Are you sure you want to delete "${category.name}"? All files in it will be lost!`)) return

        try {
            const { data: categoryFiles } = await supabase
                .from('files')
                .select('file_url')
                .eq('category_id', category.id)

            if (categoryFiles && categoryFiles.length > 0) {
                const fileUrls = categoryFiles.map(f => f.file_url)
                const { error: storageError } = await supabase.storage
                    .from('files')
                    .remove(fileUrls)

                if (storageError) console.error('Error deleting files from storage:', storageError)
            }

            const { error } = await supabase
                .from('categories')
                .delete()
                .eq('id', category.id)

            if (error) throw error

            const newCategories = categories.filter(c => c.id !== category.id)
            setCategories(newCategories)

            if (selectedCategory?.id === category.id) {
                setSelectedCategory(newCategories.length > 0 ? newCategories[0] : null)
            }
            fetchStorageUsage()
        } catch (error) {
            console.error('Error deleting category:', error)
            alert('Error deleting category')
        }
    }

    const handleLogout = async () => {
        await supabase.auth.signOut()
        navigate('/login')
    }

    if (loadingInitial) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <Loader2 className="animate-spin h-8 w-8 text-[#0f0]" />
            </div>
        )
    }

    return (
        <div className="relative min-h-screen flex flex-col font-mono text-white">
            <HackerBackground />

            {/* Navbar */}
            <nav className="bg-[#111]/90 backdrop-blur-md shadow-[0_4px_20px_rgba(0,255,0,0.1)] border-b border-[#333] h-16 flex-shrink-0 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <img src="/logo-icon.png" alt="My Cloud" className="h-10 w-10 filter brightness-125 drop-shadow-[0_0_5px_#0f0]" />
                        <span className="text-xl font-bold text-[#0f0] tracking-wider uppercase drop-shadow-[0_0_5px_rgba(0,255,0,0.5)]">My Cloud</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <div
                            className="flex items-center gap-2 cursor-pointer group"
                            onClick={() => setIsSettingsOpen(true)}
                        >
                            <div className="text-right hidden sm:block">
                                <div className="text-xs text-[#666] uppercase tracking-wider">Identity</div>
                                <div className="text-sm font-bold text-white group-hover:text-[#0f0] transition-colors">{userEmail.split('@')[0]}</div>
                            </div>
                            <div className="h-10 w-10 rounded-full border border-[#333] bg-[#000] overflow-hidden group-hover:border-[#0f0] transition-colors">
                                {userProfile?.avatar_url ? (
                                    <img src={userProfile.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center bg-[#222]">
                                        <span className="text-[#0f0] font-bold text-lg">{userEmail[0]?.toUpperCase()}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="p-2 text-[#666] hover:text-red-500 transition-colors"
                            title="Sign Out"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </nav>

            <div className="relative z-10 flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 gap-6 h-[calc(100vh-64px)]">
                {/* Sidebar - Categories */}
                <aside className="w-full md:w-64 flex-shrink-0 bg-[#222]/80 backdrop-blur-xl rounded border border-[#333] p-4 flex flex-col overflow-hidden h-48 md:h-auto transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                    <h3 className="text-sm font-semibold text-[#0f0] uppercase tracking-[0.2em] mb-4 flex-shrink-0 border-b border-[#333] pb-2">
                        Categories
                    </h3>

                    <div className="flex-1 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                        {categories.map((category) => (
                            <div
                                key={category.id}
                                onClick={() => setSelectedCategory(category)}
                                className={`group w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded transition-all duration-200 cursor-pointer border border-transparent ${selectedCategory?.id === category.id
                                    ? 'bg-[#0f0]/20 text-[#0f0] border-[#0f0]/30 translate-x-1'
                                    : 'text-[#aaa] hover:text-white hover:bg-[#333] hover:translate-x-1'
                                    }`}
                            >
                                <div className="flex items-center overflow-hidden">
                                    <Folder className={`h-4 w-4 mr-3 flex-shrink-0 ${selectedCategory?.id === category.id ? 'text-[#0f0] drop-shadow-[0_0_3px_#0f0]' : 'text-[#666]'
                                        }`} />
                                    <span className="truncate">{category.name}</span>
                                </div>
                                <button
                                    onClick={(e) => handleDeleteCategory(e, category)}
                                    className="p-1 text-[#666] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Delete Category"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        ))}

                        {categories.length === 0 && (
                            <div className="text-center py-4 text-sm text-[#555]">
                                No categories yet
                            </div>
                        )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-[#333] flex-shrink-0">
                        <form onSubmit={handleCreateCategory} className="flex gap-2">
                            <input
                                type="text"
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                placeholder="New System..."
                                className="flex-1 min-w-0 block w-full px-2 py-1.5 rounded-sm bg-[#333] border border-[#444] text-[#0f0] text-sm focus:outline-none focus:border-[#0f0] placeholder-[#555]"
                            />
                            <button
                                type="submit"
                                disabled={isCreatingCategory || !newCategoryName.trim()}
                                className="inline-flex items-center p-1.5 border border-[#0f0] rounded-sm shadow-sm text-black bg-[#0f0] hover:bg-[#0c0] hover:shadow-[0_0_10px_#0f0] focus:outline-none disabled:opacity-50 transition-all duration-300"
                            >
                                {isCreatingCategory ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <FolderPlus className="h-4 w-4" />
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Admin Link for Super User */}
                    {userEmail === 'fsoyilov@gmail.com' && (
                        <div className="mt-4 pt-4 border-t border-[#333] flex-shrink-0">
                            <button
                                onClick={() => navigate('/admin/users')}
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold rounded bg-red-900/20 text-red-500 border border-red-900/50 hover:bg-red-900/40 hover:text-red-400 transition-all uppercase tracking-widest"
                            >
                                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                                ADMIN PANEL
                            </button>
                        </div>
                    )}
                </aside>

                {/* Storage Info Widget */}
                <div className="fixed bottom-4 left-4 z-50 text-xs font-mono">
                    <div className="bg-[#111] border border-[#333] p-2 rounded shadow-lg text-[#aaa]">
                        <div className="mb-1 flex justify-between">
                            <span>STORAGE:</span>
                            <span className={storageLimit && storageUsed > storageLimit * 0.9 ? "text-red-500" : "text-[#0f0]"}>
                                {(storageUsed / 1024 / 1024).toFixed(2)} MB
                                {storageLimit ? ` / ${(storageLimit / 1024 / 1024).toFixed(0)} MB` : ' / UNLIMITED'}
                            </span>
                        </div>
                        {storageLimit && (
                            <div className="w-32 h-1 bg-[#333] rounded-full overflow-hidden">
                                <div
                                    className={`h-full ${storageUsed > storageLimit * 0.9 ? 'bg-red-500' : 'bg-[#0f0]'}`}
                                    style={{ width: `${Math.min((storageUsed / storageLimit) * 100, 100)}%` }}
                                ></div>
                            </div>
                        )}
                        {!storageLimit && <div className="text-[#0f0] mt-1">[ SUPER USER ACCESS ]</div>}
                    </div>
                </div>

                {/* Main Content - Files */}
                <main className="flex-1 bg-[#222]/80 backdrop-blur-xl rounded border border-[#333] p-6 flex flex-col overflow-hidden transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                    {selectedCategory ? (
                        <div className="h-full flex flex-col">
                            <div className="flex justify-between items-center mb-6 flex-shrink-0 border-b border-[#333] pb-4">
                                <h2 className="text-2xl font-bold text-white flex items-center gap-2 tracking-wide">
                                    <Folder className="h-6 w-6 text-[#0f0]" />
                                    <span className="text-[#0f0]">[</span> {selectedCategory.name} <span className="text-[#0f0]">]</span>
                                </h2>

                                <div>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        onChange={handleFileUpload}
                                        disabled={isUploading}
                                    />
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading}
                                        className="inline-flex items-center px-4 py-2 border border-[#0f0] text-sm font-medium rounded text-[#0f0] bg-transparent hover:bg-[#0f0] hover:text-black hover:shadow-[0_0_15px_#0f0] transition-all duration-300 disabled:opacity-50"
                                    >
                                        {isUploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                                        UPLOAD_DATA
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                                {loadingFiles ? (
                                    <div className="flex items-center justify-center h-40">
                                        <Loader2 className="h-6 w-6 animate-spin text-[#0f0]" />
                                    </div>
                                ) : files.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                        {files.map((file) => (
                                            <div key={file.id} className="relative group bg-[#333]/50 border border-[#0f0]/20 rounded p-4 hover:border-[#0f0] hover:shadow-[0_0_10px_rgba(0,255,0,0.2)] hover:-translate-y-1 transition-all duration-300">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="h-10 w-10 rounded bg-[#111] border border-[#333] flex items-center justify-center mb-3 group-hover:border-[#0f0]/50 transition-colors">
                                                            <FileText className="h-5 w-5 text-[#0f0]" />
                                                        </div>
                                                        <h3 className="text-sm font-medium text-white truncate font-mono" title={file.file_name}>
                                                            {file.file_name}
                                                        </h3>
                                                        <p className="text-xs text-[#666] mt-1 group-hover:text-[#888]">
                                                            {(file.file_size / 1024 / 1024).toFixed(2)} MB
                                                        </p>
                                                    </div>
                                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                                                        {isExcelFile(file.file_name) && (
                                                            <button
                                                                onClick={() => handlePreview(file)}
                                                                className="p-1.5 text-[#aaa] hover:text-[#0f0] bg-[#222] rounded border border-[#444] hover:border-[#0f0]"
                                                                title="Preview Excel"
                                                            >
                                                                <span className="text-xs">👁️</span>
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleDownload(file)}
                                                            className="p-1.5 text-[#aaa] hover:text-[#0f0] bg-[#222] rounded border border-[#444] hover:border-[#0f0]"
                                                            title="Download"
                                                        >
                                                            <Download className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteFile(file)}
                                                            className="p-1.5 text-[#aaa] hover:text-red-500 bg-[#222] rounded border border-[#444] hover:border-red-500"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="h-full border-2 border-dashed border-[#333] rounded flex items-center justify-center bg-[#111]/30">
                                        <div className="text-center text-[#444]">
                                            <FileText className="h-10 w-10 mx-auto mb-2 opacity-50" />
                                            <p className="font-mono">NO DATA IN SECTOR</p>
                                            <button
                                                onClick={() => fileInputRef.current?.click()}
                                                className="mt-2 text-sm text-[#0f0] hover:underline hover:text-[#0c0]"
                                            >
                                                [ Initiate Upload ]
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex items-center justify-center text-[#444]">
                            <div className="text-center">
                                <Folder className="h-16 w-16 mx-auto mb-4 opacity-50 text-[#0f0]/20" />
                                <p className="text-xl tracking-widest text-[#0f0]/50">SELECT SYSTEM</p>
                            </div>
                        </div>
                    )}
                </main>
            </div >

            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #111; 
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #333; 
                    border-radius: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #0f0; 
                }
            `}</style>

            <SettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                user={userProfile}
                onUpdateProfile={(updatedUser) => setUserProfile(updatedUser)}
            />

            <ExcelPreviewModal
                isOpen={!!previewFile}
                onClose={() => setPreviewFile(null)}
                fileUrl={fileUrlForPreview}
                fileName={previewFile?.file_name}
            />
        </div >
    )
}
