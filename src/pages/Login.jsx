import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Loader2 } from 'lucide-react'
import HackerBackground from '../components/HackerBackground'

export default function Login() {
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)
    const navigate = useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            setError(error.message)
            setLoading(false)
        } else {
            navigate('/')
        }
    }

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
            <HackerBackground />

            <div className="relative z-10 w-[400px] bg-[#222] p-10 rounded shadow-[0_15px_35px_rgba(0,0,0,0.9)] flex flex-col items-center justify-center gap-10">
                <div className="w-full flex flex-col items-center gap-10">
                    <h2 className="text-2xl text-[#0f0] uppercase font-bold tracking-wider">Sign In</h2>

                    <form className="w-full flex flex-col gap-6" onSubmit={handleLogin}>
                        {error && (
                            <div className="bg-red-900/50 border border-red-500 text-red-200 p-3 rounded text-sm text-center">
                                {error}
                            </div>
                        )}

                        <div className="relative w-full group">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-[#333] border-none outline-none p-[25px_10px_7.5px] rounded text-white font-medium text-base peer"
                            />
                            <i className="absolute left-0 p-[15px_10px] not-italic text-[#aaa] transition-all duration-500 pointer-events-none peer-focus:-translate-y-[7.5px] peer-focus:text-[0.8em] peer-focus:text-white peer-valid:-translate-y-[7.5px] peer-valid:text-[0.8em] peer-valid:text-white">Email</i>
                        </div>

                        <div className="relative w-full group">
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-[#333] border-none outline-none p-[25px_10px_7.5px] rounded text-white font-medium text-base peer"
                            />
                            <i className="absolute left-0 p-[15px_10px] not-italic text-[#aaa] transition-all duration-500 pointer-events-none peer-focus:-translate-y-[7.5px] peer-focus:text-[0.8em] peer-focus:text-white peer-valid:-translate-y-[7.5px] peer-valid:text-[0.8em] peer-valid:text-white">Password</i>
                        </div>

                        <div className="flex justify-end w-full text-sm">
                            <Link to="/register" className="text-[#0f0] font-semibold hover:text-white transition-colors decoration-none">Signup</Link>
                        </div>

                        <div className="relative w-full">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full p-2.5 bg-[#0f0] text-black font-semibold text-[1.35em] tracking-[0.05em] cursor-pointer rounded hover:opacity-80 active:opacity-60 disabled:opacity-50 transition-all flex justify-center items-center"
                            >
                                {loading ? <Loader2 className="animate-spin h-6 w-6" /> : 'Login'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
