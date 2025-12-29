import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, User, Shield, ShieldAlert, Search } from 'lucide-react'
import HackerBackground from '../components/HackerBackground'

export default function AdminUsers() {
    const navigate = useNavigate()
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        const checkAdmin = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user || user.email !== 'fsoyilov@gmail.com') {
                navigate('/')
                return
            }
            fetchUsers()
        }
        checkAdmin()
    }, [])

    const fetchUsers = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setUsers(data)
        } catch (error) {
            console.error('Error fetching users:', error)
            alert('Error fetching user list. Make sure you ran the SQL script!')
        } finally {
            setLoading(false)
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

            {/* Navbar */}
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
                                            <button className="text-[#666] hover:text-white px-3 py-1 text-xs border border-[#333] rounded hover:border-[#666] transition">
                                                DETAILS
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredUsers.length === 0 && (
                        <div className="p-8 text-center text-[#444]">
                            No users found matching "{searchTerm}"
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}
