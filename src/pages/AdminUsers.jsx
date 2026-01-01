import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, User, Shield, ShieldAlert, Search } from 'lucide-react'
import HackerBackground from '../components/HackerBackground'

export default function AdminUsers() {
    const navigate = useNavigate()
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedUser, setSelectedUser] = useState(null)
    const [userDetails, setUserDetails] = useState(null)
    const [loadingDetails, setLoadingDetails] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')

    const checkAdmin = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user || user.email !== 'fsoyilov@gmail.com') {
            navigate('/')
            return
        }
        fetchUsers()
    }

    useEffect(() => {
        checkAdmin()
    }, [])

    const fetchUsers = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('id, email, role, created_at, avatar_url')
                .order('created_at', { ascending: false })

            console.log('Fetched Users:', data) // Debugging

            if (error) throw error
            setUsers(data)
        } catch (error) {
            console.error('Error fetching users:', error)
            alert('Error fetching user list. Make sure you ran the SQL script!')
        } finally {
            setLoading(false)
        }
    }

    const handleViewDetails = async (user) => {
        setSelectedUser(user)
        setLoadingDetails(true)
        try {
            // Fetch stats
            const { data: files, error: filesError } = await supabase
                .from('files')
                .select('*')
                .eq('user_id', user.id)

            if (filesError) throw filesError

            const { data: categories, error: catsError } = await supabase
                .from('categories')
                .select('*')
                .eq('user_id', user.id)

            if (catsError) throw catsError

            const totalSize = files.reduce((acc, file) => acc + (file.file_size || 0), 0)

            setUserDetails({
                fileCount: files.length,
                totalSize,
                categoryCount: categories.length,
                categories,
                files
            })
        } catch (error) {
            console.error('Error fetching details:', error)
            alert('Error fetching user details. Ensure you ran the latest SQL script!')
        } finally {
            setLoadingDetails(false)
        }
    }


    const filteredUsers = users.filter(user =>
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.id?.includes(searchTerm)
    )

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <Loader2 className="animate-spin h-8 w-8 text-[#0f0]" />
            </div>
        )
    }

    return (
        <div className="relative min-h-screen flex flex-col font-mono text-white bg-black">
            <HackerBackground />

            {/* ... Navbar ... */}
            <nav className="bg-[#111]/90 backdrop-blur-md border-b border-[#333] h-16 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 h-full flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/')}
                            className="p-2 hover:bg-[#333] rounded text-[#0f0] transition-colors"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                        <div className="flex items-center gap-2">
                            <ShieldAlert className="h-6 w-6 text-red-500" />
                            <span className="text-xl font-bold text-red-500 tracking-wider">ADMIN PANEL</span>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="relative z-10 max-w-7xl mx-auto w-full px-4 py-8">
                {/* ... Main Content ... */}
                <div className="bg-[#111]/80 backdrop-blur-xl border border-[#333] rounded-lg overflow-hidden shadow-[0_0_20px_rgba(255,0,0,0.1)]">

                    {/* Header & Search */}
                    <div className="p-6 border-b border-[#333] flex flex-col md:flex-row justify-between items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                                <User className="h-6 w-6 text-[#0f0]" />
                                SYSTEM USERS <span className="text-[#666] text-sm font-normal">({users.length})</span>
                            </h1>
                            <p className="text-[#666] text-sm mt-1">Manage system access and permissions.</p>
                        </div>

                        <div className="relative w-full md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#666]" />
                            <input
                                type="text"
                                placeholder="Search email or ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-[#000] border border-[#333] rounded pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-[#0f0] placeholder-[#444]"
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#0f0]/5 text-[#0f0] text-xs uppercase tracking-wider border-b border-[#333]">
                                    <th className="p-4 font-medium">User ID</th>
                                    <th className="p-4 font-medium">Email</th>
                                    <th className="p-4 font-medium">Role</th>
                                    <th className="p-4 font-medium">Joined</th>
                                    <th className="p-4 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#222]">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-[#333]/30 transition-colors">
                                        <td className="p-4 text-[#666] font-mono text-xs truncate max-w-[150px]" title={user.id}>
                                            {user.id}
                                        </td>
                                        <td className="p-4 font-medium text-white">
                                            {user.email}
                                            {user.email === 'fsoyilov@gmail.com' && (
                                                <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-red-500/20 text-red-500 border border-red-500/50">SUPER</span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs border ${user.role === 'admin'
                                                ? 'bg-[#0f0]/10 text-[#0f0] border-[#0f0]/30'
                                                : 'bg-[#333] text-[#aaa] border-[#444]'
                                                }`}>
                                                {user.role || 'user'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-[#888] text-sm">
                                            {new Date(user.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() => handleViewDetails(user)}
                                                className="text-[#0f0] hover:bg-[#0f0]/10 px-3 py-1 text-xs border border-[#0f0]/30 rounded hover:border-[#0f0] transition uppercase font-bold tracking-wider"
                                            >
                                                DETAILS
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* User Details Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-[#111] border border-[#333] rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.8)]">

                        <div className="p-6 border-b border-[#333] flex justify-between items-start">
                            <div className="flex gap-4 items-center">
                                <div className="h-16 w-16 rounded-full border border-[#333] bg-[#000] overflow-hidden flex-shrink-0">
                                    {selectedUser.avatar_url ? (
                                        <img src={selectedUser.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center bg-[#222]">
                                            <span className="text-[#0f0] font-bold text-2xl">{selectedUser.email[0]?.toUpperCase()}</span>
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                        <User className="h-5 w-5 text-[#0f0]" />
                                        USER_PROFILE: <span className="text-[#0f0]">{selectedUser.email}</span>
                                    </h2>
                                    <p className="text-[#666] text-xs font-mono mt-1">ID: {selectedUser.id}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="text-[#666] hover:text-white"
                            >
                                [CLOSE]
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto custom-scrollbar">
                            {loadingDetails ? (
                                <div className="flex justify-center py-10">
                                    <Loader2 className="animate-spin h-8 w-8 text-[#0f0]" />
                                </div>
                            ) : userDetails ? (
                                <div className="space-y-6">
                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="bg-[#222] p-4 rounded border border-[#333]">
                                            <div className="text-[#aaa] text-xs uppercase tracking-widest mb-1">Total Files</div>
                                            <div className="text-2xl font-bold text-white">{userDetails.fileCount}</div>
                                        </div>
                                        <div className="bg-[#222] p-4 rounded border border-[#333]">
                                            <div className="text-[#aaa] text-xs uppercase tracking-widest mb-1">Storage Used</div>
                                            <div className="text-2xl font-bold text-[#0f0]">{(userDetails.totalSize / 1024 / 1024).toFixed(2)} MB</div>
                                        </div>
                                        <div className="bg-[#222] p-4 rounded border border-[#333]">
                                            <div className="text-[#aaa] text-xs uppercase tracking-widest mb-1">Categories</div>
                                            <div className="text-2xl font-bold text-white">{userDetails.categoryCount}</div>
                                        </div>
                                    </div>

                                    {/* Categories List */}
                                    <div>
                                        <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-[#333] pb-2 mb-3">
                                            System Categories
                                        </h3>
                                        {userDetails.categories.length > 0 ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                {userDetails.categories.map(cat => (
                                                    <div key={cat.id} className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded border border-[#333]">
                                                        <span className="text-[#aaa] text-sm">{cat.name}</span>
                                                        <span className="text-[#666] text-xs font-mono">
                                                            {userDetails.files.filter(f => f.category_id === cat.id).length} files
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-[#444] text-sm italic">No categories created.</p>
                                        )}
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
