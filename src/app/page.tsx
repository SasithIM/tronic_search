'use client';

import { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard';
import productsData from '../../public/products.json';
import Fuse from 'fuse.js';

interface Product {
  url: string;
  title: string;
  slug: string;
  priority: number;
}

export default function Home() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  useEffect(() => {
    // Load products from JSON
    // In a real app, we might fetch this from an API or import it if it's small enough
    // Here we imported it directly, but we need to handle the case where it might be empty initially
    // or if we want to fetch it dynamically.
    // For now, using the imported data is fine.
    // We'll cast it to Product[] because the JSON import might be inferred loosely
    setAllProducts(productsData as Product[]);
    setResults(productsData as Product[]);
  }, []);

  useEffect(() => {
    if (!query) {
      setResults(allProducts);
      return;
    }

    const fuse = new Fuse(allProducts, {
      keys: ['title', 'slug'],
      threshold: 0.3,
      distance: 100,
      ignoreLocation: true,
      useExtendedSearch: true,
    });

    // Transform query to match all terms (AND logic)
    // e.g., "node 32" -> "'node '32"
    const formattedQuery = query
      .split(/\s+/)
      .filter((term) => term.length > 0)
      .map((term) => `'${term}`)
      .join(' ');

    const fuseResults = fuse.search(formattedQuery);
    const filtered = fuseResults.map((result) => result.item);
    setResults(filtered);
  }, [query, allProducts]);

  return (
    <main className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-900 dark:text-white">
          Tronic.lk Search Engine
        </h1>

        <div className="mb-8">
          <input
            type="text"
            placeholder="Search for products..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full p-4 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm"
          />
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-right">
            Showing {results.length} results
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {results.slice(0, 50).map((product) => ( // Limit to 50 for performance initially
            <ProductCard key={product.url} product={product} />
          ))}
        </div>

        {results.length > 50 && (
          <div className="mt-8 text-center text-gray-500">
            And {results.length - 50} more... refine your search to see them.
          </div>
        )}
      </div>
    </main>
  );
}
