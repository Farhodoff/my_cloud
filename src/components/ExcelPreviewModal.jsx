import { useState, useEffect } from 'react'
import { X, Loader2, FileSpreadsheet } from 'lucide-react'
import * as XLSX from 'xlsx'

export default function ExcelPreviewModal({ isOpen, onClose, fileUrl, fileName }) {
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        if (isOpen && fileUrl) {
            loadFile()
        } else {
            // Reset state on close
            setData([])
            setLoading(true)
            setError(null)
        }
    }, [isOpen, fileUrl])

    const loadFile = async () => {
        setLoading(true)
        setError(null)
        try {
            // Fetch file blob
            const response = await fetch(fileUrl)
            if (!response.ok) throw new Error('Failed to fetch file')

            const blob = await response.blob()
            const arrayBuffer = await blob.arrayBuffer()

            // Parse Workbook
            const workbook = XLSX.read(arrayBuffer, { type: 'array' })
            const sheetName = workbook.SheetNames[0]
            const worksheet = workbook.Sheets[sheetName]

            // Convert to JSON
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
            setData(jsonData)
        } catch (err) {
            console.error('Error parsing excel:', err)
            setError('Could not read Excel file. Format may be unsupported.')
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-mono">
            <div className="bg-[#111] rounded-lg shadow-[0_0_50px_rgba(0,255,0,0.1)] w-full max-w-5xl border border-[#333] flex flex-col h-[80vh]">

                {/* Header */}
                <div className="px-6 py-4 border-b border-[#333] flex justify-between items-center bg-[#1a1a1a]">
                    <h3 className="text-lg font-bold text-white tracking-wider flex items-center gap-2 truncate max-w-md">
                        <FileSpreadsheet className="h-5 w-5 text-[#0f0]" />
                        PREVIEW: <span className="text-[#0f0] truncate">{fileName}</span>
                    </h3>
                    <button onClick={onClose} className="text-[#666] hover:text-[#fff] transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-auto p-6 custom-scrollbar bg-black">
                    {loading ? (
                        <div className="h-full flex flex-col items-center justify-center gap-4">
                            <Loader2 className="h-10 w-10 text-[#0f0] animate-spin" />
                            <p className="text-[#0f0] text-sm animate-pulse">DECRYPTING DATA...</p>
                        </div>
                    ) : error ? (
                        <div className="h-full flex items-center justify-center text-red-500">
                            {error}
                        </div>
                    ) : (
                        <div className="relative">
                            {data.length > 0 ? (
                                <table className="w-full text-left border-collapse border border-[#333]">
                                    <tbody>
                                        {data.map((row, rowIndex) => (
                                            <tr key={rowIndex} className="hover:bg-[#333]/30">
                                                {row.map((cell, cellIndex) => (
                                                    <td
                                                        key={cellIndex}
                                                        className={`p-2 border border-[#333] text-sm whitespace-nowrap ${rowIndex === 0 ? 'bg-[#222] font-bold text-[#0f0]' : 'text-[#ccc]'}`}
                                                    >
                                                        {cell}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p className="text-[#666] text-center italic mt-10">Sheet is empty.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
