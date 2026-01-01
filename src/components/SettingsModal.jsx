import { useState, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { X, Save, Loader2, Camera, Lock, User, Shield } from 'lucide-react'

export default function SettingsModal({ isOpen, onClose, user, onUpdateProfile }) {
    const [activeTab, setActiveTab] = useState('profile') // 'profile' | 'security'
    const [isSaving, setIsSaving] = useState(false)
    const [uploadingAvatar, setUploadingAvatar] = useState(false)

    // Password State
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [passwordError, setPasswordError] = useState('')
    const [passwordSuccess, setPasswordSuccess] = useState('')

    const fileInputRef = useRef(null)

    if (!isOpen) return null

    const handleAvatarUpload = async (event) => {
        try {
            setUploadingAvatar(true)
            const file = event.target.files[0]
            if (!file) return

            // 1. Upload to Storage
            const fileExt = file.name.split('.').pop()
            const fileName = `${user.id}-${Date.now()}.${fileExt}`
            const filePath = `${fileName}`

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, file)

            if (uploadError) throw uploadError

            // 2. Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath)

            // 3. Update Profile
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ avatar_url: publicUrl })
                .eq('id', user.id)

            if (updateError) throw updateError

            onUpdateProfile({ ...user, avatar_url: publicUrl })
            alert('Profile picture updated!')

        } catch (error) {
            console.error('Error uploading avatar:', error)
            alert('Error updating profile picture: ' + error.message)
        } finally {
            setUploadingAvatar(false)
        }
    }

    const handlePasswordChange = async (e) => {
        e.preventDefault()
        setPasswordError('')
        setPasswordSuccess('')

        if (password.length < 6) {
            setPasswordError('Password must be at least 6 characters')
            return
        }

        if (password !== confirmPassword) {
            setPasswordError('Passwords do not match')
            return
        }

        setIsSaving(true)
        try {
            const { error } = await supabase.auth.updateUser({
                password: password
            })

            if (error) throw error

            setPasswordSuccess('Password updated successfully!')
            setPassword('')
            setConfirmPassword('')
        } catch (error) {
            setPasswordError(error.message)
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-mono">
            <div className="bg-[#111] rounded-lg shadow-[0_0_50px_rgba(0,255,0,0.1)] w-full max-w-md border border-[#333] overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="px-6 py-4 border-b border-[#333] flex justify-between items-center bg-[#1a1a1a]">
                    <h3 className="text-lg font-bold text-white tracking-wider flex items-center gap-2">
                        <User className="h-5 w-5 text-[#0f0]" />
                        SYSTEM_SETTINGS
                    </h3>
                    <button onClick={onClose} className="text-[#666] hover:text-[#fff] transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-[#333]">
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`flex-1 py-3 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'profile'
                                ? 'bg-[#0f0]/10 text-[#0f0] border-b-2 border-[#0f0]'
                                : 'text-[#666] hover:text-white hover:bg-[#222]'
                            }`}
                    >
                        Profile
                    </button>
                    <button
                        onClick={() => setActiveTab('security')}
                        className={`flex-1 py-3 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'security'
                                ? 'bg-[#0f0]/10 text-[#0f0] border-b-2 border-[#0f0]'
                                : 'text-[#666] hover:text-white hover:bg-[#222]'
                            }`}
                    >
                        Security
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {activeTab === 'profile' ? (
                        <div className="space-y-6">
                            {/* Avatar Section */}
                            <div className="flex flex-col items-center">
                                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                    <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#333] bg-[#000] relative">
                                        {user?.avatar_url ? (
                                            <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-[#222] text-[#444]">
                                                <User className="w-10 h-10" />
                                            </div>
                                        )}
                                        {/* Overlay */}
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Camera className="w-8 h-8 text-[#0f0]" />
                                        </div>
                                    </div>
                                    {uploadingAvatar && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-full">
                                            <Loader2 className="w-8 h-8 text-[#0f0] animate-spin" />
                                        </div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleAvatarUpload}
                                    disabled={uploadingAvatar}
                                />
                                <p className="text-[#666] text-xs mt-2 text-center">Click to upload new avatar</p>
                            </div>

                            {/* Info Section */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[#666] text-xs uppercase mb-1">Email Identity</label>
                                    <div className="w-full bg-[#1a1a1a] border border-[#333] rounded px-3 py-2 text-white text-sm font-mono flex items-center justify-between">
                                        {user?.email}
                                        <Shield className="w-4 h-4 text-[#0f0]" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[#666] text-xs uppercase mb-1">System ID</label>
                                    <div className="w-full bg-[#1a1a1a] border border-[#333] rounded px-3 py-2 text-[#666] text-xs font-mono break-all">
                                        {user?.id}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handlePasswordChange} className="space-y-4">
                            {passwordError && (
                                <div className="p-3 bg-red-900/20 border border-red-900/50 text-red-500 text-xs rounded">
                                    {passwordError}
                                </div>
                            )}
                            {passwordSuccess && (
                                <div className="p-3 bg-green-900/20 border border-green-900/50 text-[#0f0] text-xs rounded">
                                    {passwordSuccess}
                                </div>
                            )}

                            <div>
                                <label className="block text-[#666] text-xs uppercase mb-1">New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#444]" />
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-[#000] border border-[#333] rounded pl-9 pr-4 py-2 text-white placeholder-[#444] text-sm focus:outline-none focus:border-[#0f0]"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[#666] text-xs uppercase mb-1">Confirm Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#444]" />
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full bg-[#000] border border-[#333] rounded pl-9 pr-4 py-2 text-white placeholder-[#444] text-sm focus:outline-none focus:border-[#0f0]"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSaving || !password}
                                className="w-full flex items-center justify-center py-2 bg-[#0f0] text-black font-bold uppercase tracking-wider rounded border border-[#0f0] hover:bg-[#0c0] hover:shadow-[0_0_15px_#0f0] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                            >
                                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'UPDATE_CREDENTIALS'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}
