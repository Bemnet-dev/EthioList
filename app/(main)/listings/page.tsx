'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, MapPin, Grid3X3, List as ListIcon, Filter, ArrowRight, Bookmark, SlidersHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

type Listing = {
  id: string | number;
  title?: string;
  type?: string;
  location?: string;
  price?: string;
  images?: string[];
  specs?: { value?: string }[];
  created_at?: string;
};

type SortOption = 'newest' | 'price-low' | 'price-high' | 'title';

const assetTypes = ['All', 'Property', 'Vehicle', 'Land'];

const parsePrice = (price?: string) => {
  if (!price) return 0;
  const normalized = price.toLowerCase().replace(/,/g, '');
  const value = Number(normalized.match(/\d+(\.\d+)?/)?.[0] || 0);
  if (normalized.includes('b')) return value * 1000000000;
  if (normalized.includes('m')) return value * 1000000;
  if (normalized.includes('k')) return value * 1000;
  return value;
};

export default function ListingsPage() {
  const [activeTab, setActiveTab] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [withImagesOnly, setWithImagesOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchListings = async () => {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'Active')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setListings(data);
      }
      setIsLoading(false);
    };
    fetchListings();
  }, []);

  useEffect(() => {
    const loadFavorites = async () => {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('favorites')
          .select('listing_id')
          .eq('user_id', user.id);

        if (!error && data) {
          setFavorites(data.map(f => f.listing_id.toString()));
        }
      } catch (e) {
        console.warn("Favorites table might not exist yet:", e);
      }
    };

    loadFavorites();
  }, [user]);

  const locations = useMemo(() => {
    const unique = new Set(
      listings
        .map((listing) => listing.location?.trim())
        .filter((location): location is string => Boolean(location))
    );
    return ['All', ...Array.from(unique).sort()];
  }, [listings]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : undefined;
    const max = maxPrice ? Number(maxPrice) : undefined;

    return listings
      .filter((item) => {
        const listingId = item.id.toString();
        const priceNumber = parsePrice(item.price);
        const searchable = [
          item.title,
          item.type,
          item.location,
          item.price,
          item.specs?.map((spec) => spec.value).join(' '),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (activeTab !== 'All' && item.type !== activeTab) return false;
        if (locationFilter !== 'All' && item.location !== locationFilter) return false;
        if (normalizedQuery && !searchable.includes(normalizedQuery)) return false;
        if (min !== undefined && priceNumber < min) return false;
        if (max !== undefined && priceNumber > max) return false;
        if (withImagesOnly && (!item.images || item.images.length === 0)) return false;
        if (savedOnly && !favorites.includes(listingId)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return parsePrice(a.price) - parsePrice(b.price);
        if (sortBy === 'price-high') return parsePrice(b.price) - parsePrice(a.price);
        if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      });
  }, [activeTab, favorites, listings, locationFilter, maxPrice, minPrice, query, savedOnly, sortBy, withImagesOnly]);

  const activeFilterCount = [
    activeTab !== 'All',
    locationFilter !== 'All',
    Boolean(query.trim()),
    Boolean(minPrice),
    Boolean(maxPrice),
    withImagesOnly,
    savedOnly,
    sortBy !== 'newest',
  ].filter(Boolean).length;

  const resetFilters = () => {
    setActiveTab('All');
    setLocationFilter('All');
    setQuery('');
    setMinPrice('');
    setMaxPrice('');
    setWithImagesOnly(false);
    setSavedOnly(false);
    setSortBy('newest');
  };

  const toggleFavorite = async (e: React.MouseEvent, listingId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push('/login');
      return;
    }

    const isFav = favorites.includes(listingId);

    if (isFav) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('listing_id', listingId);

      if (!error) {
        setFavorites(favorites.filter(id => id !== listingId));
      }
    } else {
      const { error } = await supabase
        .from('favorites')
        .insert([{ user_id: user.id, listing_id: listingId }]);

      if (!error) {
        setFavorites([...favorites, listingId]);
      }
    }
  };

  const filterPanel = (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.8fr_0.55fr_0.55fr_0.75fr_auto] lg:items-end">
      <label className="block">
        <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-zinc-500">Search</span>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, location, price, specs..."
            className="w-full border border-[#e7dcb8] bg-white py-3 pl-12 pr-4 font-medium outline-none transition focus:border-[#073b2d] focus:ring-4 focus:ring-[#f4c430]/20"
          />
        </div>
      </label>

      <label className="block">
        <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-zinc-500">Location</span>
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="w-full border border-[#e7dcb8] bg-white px-4 py-3 font-medium outline-none transition focus:border-[#073b2d] focus:ring-4 focus:ring-[#f4c430]/20"
        >
          {locations.map((location) => (
            <option key={location} value={location}>{location}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-zinc-500">Min</span>
        <input
          type="number"
          min="0"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="0"
          className="w-full border border-[#e7dcb8] bg-white px-4 py-3 font-medium outline-none transition focus:border-[#073b2d] focus:ring-4 focus:ring-[#f4c430]/20"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-zinc-500">Max</span>
        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Any"
          className="w-full border border-[#e7dcb8] bg-white px-4 py-3 font-medium outline-none transition focus:border-[#073b2d] focus:ring-4 focus:ring-[#f4c430]/20"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-zinc-500">Sort</span>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="w-full border border-[#e7dcb8] bg-white px-4 py-3 font-medium outline-none transition focus:border-[#073b2d] focus:ring-4 focus:ring-[#f4c430]/20"
        >
          <option value="newest">Newest first</option>
          <option value="price-low">Price low to high</option>
          <option value="price-high">Price high to low</option>
          <option value="title">Title A-Z</option>
        </select>
      </label>

      <button
        onClick={resetFilters}
        className="inline-flex items-center justify-center gap-2 border border-[#e7dcb8] bg-white px-4 py-3 text-sm font-black uppercase tracking-[0.14em] text-[#073b2d] transition hover:border-[#073b2d]"
      >
        <X size={16} />
        Reset
      </button>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#fff8e7] pb-24 text-[#10251c]">
      <div className="relative overflow-hidden bg-[#073b2d] px-6 py-14 text-white md:px-12">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-[#b22234]/50" />
        <div className="relative mx-auto max-w-screen-2xl">
          <div className="inline-flex items-center gap-2 bg-[#f4c430] px-3 py-2 text-xs font-black uppercase tracking-[0.18em] text-[#10251c]">
            <SlidersHorizontal size={15} />
            Advanced filters
          </div>
          <h1 className="mt-5 text-5xl font-black tracking-tight md:text-7xl">Explore Ethio List</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#fff6d8]">
            Search by title, location, specs, category, price range, saved assets, image availability, and sort order.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-screen-2xl px-6 pt-8 md:px-12">
        <div className="border border-[#e7dcb8] bg-white p-4 shadow-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {assetTypes.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-3 text-sm font-black uppercase tracking-[0.14em] transition whitespace-nowrap ${
                    activeTab === tab
                      ? 'bg-[#073b2d] text-white'
                      : 'bg-[#fff8e7] text-[#073b2d] hover:bg-[#f4c430]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setWithImagesOnly(!withImagesOnly)}
                className={`px-4 py-3 text-xs font-black uppercase tracking-[0.14em] transition ${
                  withImagesOnly ? 'bg-[#b22234] text-white' : 'border border-[#e7dcb8] bg-white text-zinc-700'
                }`}
              >
                Images only
              </button>
              <button
                onClick={() => setSavedOnly(!savedOnly)}
                className={`px-4 py-3 text-xs font-black uppercase tracking-[0.14em] transition ${
                  savedOnly ? 'bg-[#f4c430] text-[#10251c]' : 'border border-[#e7dcb8] bg-white text-zinc-700'
                }`}
              >
                Saved
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center gap-2 bg-[#073b2d] px-4 py-3 text-xs font-black uppercase tracking-[0.14em] text-white lg:hidden"
              >
                <Filter size={16} />
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </button>
              <div className="hidden border border-[#e7dcb8] bg-white p-1 shadow-sm lg:flex">
                <button onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'bg-[#fff8e7] text-[#073b2d]' : 'text-zinc-400 hover:text-[#073b2d]'}`}>
                  <Grid3X3 size={20} />
                </button>
                <button onClick={() => setViewMode('list')} className={`p-2 ${viewMode === 'list' ? 'bg-[#fff8e7] text-[#073b2d]' : 'text-zinc-400 hover:text-[#073b2d]'}`}>
                  <ListIcon size={20} />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 hidden lg:block">{filterPanel}</div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="mt-5 overflow-hidden lg:hidden"
              >
                {filterPanel}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mb-6 mt-8 flex flex-col justify-between gap-3 text-sm font-medium text-zinc-500 sm:flex-row sm:items-center">
          <div>
            Showing <span className="font-black text-[#10251c]">{filteredProducts.length}</span> of {listings.length} results
            {activeFilterCount > 0 && <span> with {activeFilterCount} active filter{activeFilterCount === 1 ? '' : 's'}</span>}
          </div>
          {isLoading && <div>Loading listings...</div>}
        </div>

        <div className={viewMode === 'grid' ? "grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3" : "flex flex-col gap-6"}>
          {filteredProducts.map((item) => {
            const listingId = item.id.toString();

            return (
              <div
                key={listingId}
                className={`group relative flex overflow-hidden bg-white shadow-lg transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl ${
                  viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col h-full'
                }`}
              >
                <Link href={`/listings/${listingId}`} className="absolute inset-0 z-0" aria-label={`View ${item.title || 'listing'}`} />
                <div className={`relative overflow-hidden ${viewMode === 'list' ? 'h-72 w-full sm:h-auto sm:w-2/5' : 'h-[22rem] w-full'}`}>
                  <div className="absolute left-5 top-5 z-10 bg-white px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-[#10251c]">
                    {item.type || 'Asset'}
                  </div>
                  <button
                    onClick={(e) => toggleFavorite(e, listingId)}
                    className="absolute right-5 top-5 z-20 bg-white p-2.5 text-zinc-700 transition hover:bg-[#f4c430]"
                    aria-label={favorites.includes(listingId) ? "Remove from favorites" : "Save listing"}
                  >
                    <Bookmark size={18} className={favorites.includes(listingId) ? "fill-[#073b2d] text-[#073b2d]" : ""} />
                  </button>
                  {item.images && item.images.length > 0 ? (
                    <Image src={item.images[0]} alt={item.title || 'Listing'} fill className="object-cover transition duration-700 group-hover:scale-105" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-200 text-zinc-400">No Image</div>
                  )}
                </div>
                <div className={`relative z-10 flex flex-col justify-between bg-white p-7 pointer-events-none ${viewMode === 'list' ? 'sm:w-3/5' : 'flex-grow'}`}>
                  <div>
                    <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-[#0b6b4f]">
                      <MapPin size={14} />
                      {item.location || 'Location on request'}
                    </div>
                    <h3 className="text-2xl font-black leading-tight tracking-tight text-[#10251c] transition group-hover:text-[#073b2d]">{item.title}</h3>
                    <p className="mt-3 text-sm font-medium leading-6 text-zinc-500">
                      {item.specs && item.specs.length > 0 ? item.specs[0].value : 'Contact for details'}
                    </p>
                  </div>
                  <div className="mt-8 flex items-end justify-between border-t border-[#e7dcb8] pt-5">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-zinc-400">Asking price</span>
                      <div className="mt-1 text-2xl font-black tracking-tight text-[#10251c]">{item.price || 'Inquire'}</div>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center bg-[#073b2d] text-white transition group-hover:bg-[#f4c430] group-hover:text-[#10251c]">
                      <ArrowRight size={20} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!isLoading && filteredProducts.length === 0 && (
          <div className="mt-10 border border-dashed border-[#e7dcb8] bg-white p-10 text-center">
            <p className="text-xl font-black text-[#10251c]">No listings match those filters.</p>
            <button onClick={resetFilters} className="mt-4 bg-[#073b2d] px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-white">
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
