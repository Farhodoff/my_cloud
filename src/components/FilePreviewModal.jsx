import React from 'react'
import { X, FileText, Image, Film, Music, ExternalLink } from 'lucide-react'

export default function FilePreviewModal({ isOpen, onClose, file, fileUrl, content }) {
    if (!isOpen || !file) return null

    const isImage = file.file_type.startsWith('image/')
    const isVideo = file.file_type.startsWith('video/')
    const isAudio = file.file_type.startsWith('audio/')
    const isPDF = file.file_type === 'application/pdf'
    const isText = file.file_type === 'text/plain' || file.file_name.toLowerCase().endsWith('.txt')

    return (
        <div className="fixed inset-0 z-[60] overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">

                {/* Overlay */}
                <div
                    className="fixed inset-0 transition-opacity"
                    aria-hidden="true"
                    onClick={onClose}
                >
                    <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm"></div>
                </div>

                {/* Modal Content */}
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="relative z-50 inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl sm:my-8 sm:align-middle sm:max-w-4xl w-full">
                    {/* Header */}
                    <div className="bg-white px-4 py-3 sm:px-6 flex justify-between items-center border-b border-gray-100">
                        <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center gap-2 truncate pr-4">
                            {isImage ? <Image className="h-5 w-5 text-blue-500" /> :
                                isText ? <FileText className="h-5 w-5 text-green-500" /> :
                                    isVideo ? <Film className="h-5 w-5 text-red-500" /> :
                                        isAudio ? <Music className="h-5 w-5 text-purple-500" /> :
                                            isPDF ? <FileText className="h-5 w-5 text-orange-500" /> :
                                                <FileText className="h-5 w-5 text-gray-400" />
                            }
                            <span className="truncate">{file.file_name}</span>
                        </h3>
                        <button
                            type="button"
                            className="bg-gray-100 rounded-full p-1 text-gray-400 hover:text-gray-500 hover:bg-gray-200 focus:outline-none"
                            onClick={onClose}
                        >
                            <span className="sr-only">Close</span>
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="bg-gray-50 p-6 flex justify-center items-center min-h-[300px] max-h-[80vh] overflow-auto">
                        {isImage ? (
                            <img
                                src={fileUrl}
                                alt={file.file_name}
                                className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                            />
                        ) : isVideo ? (
                            <video
                                controls
                                className="max-w-full max-h-[70vh] rounded-lg shadow-sm"
                            >
                                <source src={fileUrl} type={file.file_type} />
                                Your browser does not support the video tag.
                            </video>
                        ) : isAudio ? (
                            <div className="w-full max-w-md p-6 bg-white rounded-xl shadow-sm border border-gray-200">
                                <div className="flex justify-center mb-6">
                                    <div className="h-20 w-20 bg-purple-100 rounded-full flex items-center justify-center animate-pulse">
                                        <Music className="h-10 w-10 text-purple-600" />
                                    </div>
                                </div>
                                <audio
                                    controls
                                    className="w-full"
                                    src={fileUrl}
                                >
                                    Your browser does not support the audio element.
                                </audio>
                            </div>
                        ) : isPDF ? (
                            <iframe
                                src={fileUrl}
                                className="w-full h-full min-h-[70vh] rounded-lg shadow-sm border border-gray-200"
                                title="PDF Preview"
                            />
                        ) : isText ? (
                            <div className="w-full h-full bg-white p-6 rounded-lg shadow-sm border border-gray-200 overflow-auto">
                                <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800">
                                    {content || 'Loading content...'}
                                </pre>
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="mx-auto h-16 w-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                                    <FileText className="h-8 w-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900">Preview not available</h3>
                                <p className="mt-1 text-sm text-gray-500 mb-4">
                                    This file type cannot be previewed directly.
                                </p>
                                <a
                                    href={fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                >
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    Open in New Tab
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="bg-white px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse border-t border-gray-100">
                        <a
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden sm:inline-flex justify-center rounded-xl border border-blue-200 shadow-sm px-4 py-2 bg-blue-50 text-base font-medium text-blue-700 hover:bg-blue-100 focus:outline-none ml-3 sm:text-sm items-center"
                        >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Open Original
                        </a>
                        <button
                            type="button"
                            className="mt-3 w-full inline-flex justify-center rounded-xl border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
