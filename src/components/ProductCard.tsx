'use client';

import { useState, useEffect } from 'react';

interface Product {
    url: string;
    title: string;
    slug: string;
    priority: number;
}

interface Metadata {
    title?: string;
    description?: string;
    image?: string;
}

export default function ProductCard({ product }: { product: Product }) {
    const [metadata, setMetadata] = useState<Metadata | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Lazy load metadata when the component mounts (or use IntersectionObserver for better performance)
        // For now, we'll fetch immediately on mount
        const fetchMetadata = async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/metadata?url=${encodeURIComponent(product.url)}`);
                if (res.ok) {
                    const data = await res.json();
                    setMetadata(data);
                }
            } catch (error) {
                console.error('Failed to load metadata', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMetadata();
    }, [product.url]);

    return (
        <a
            href={product.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-4 border rounded-lg hover:shadow-lg transition-shadow bg-white dark:bg-gray-800 dark:border-gray-700"
        >
            <div className="flex flex-col h-full">
                {metadata?.image ? (
                    <div className="w-full h-48 mb-4 overflow-hidden rounded-md bg-gray-100 dark:bg-gray-700">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={metadata.image}
                            alt={metadata.title || product.title}
                            className="w-full h-full object-contain"
                        />
                    </div>
                ) : (
                    <div className="w-full h-48 mb-4 bg-gray-200 dark:bg-gray-700 rounded-md flex items-center justify-center text-gray-400">
                        {loading ? 'Loading...' : 'No Image'}
                    </div>
                )}

                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white line-clamp-2">
                    {metadata?.title || product.title}
                </h3>

                {metadata?.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3">
                        {metadata.description}
                    </p>
                )}
            </div>
        </a>
    );
}
