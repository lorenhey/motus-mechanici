import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import catalog from '../data/catalog.json';
import MechanismThumbnail from '../components/MechanismThumbnail';
import type { MechanismDefinition } from '../engine/types';

const ITEMS_PER_PAGE = 24;

export default function Catalog() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'ANIMATED' | 'LINKAGE' | 'GEAR' | 'PULLEY' | 'CAM'>('ANIMATED');
  const [page, setPage] = useState(1);

  // Cast dataset
  const allMechanisms = catalog as unknown as MechanismDefinition[];

  // Filter mechanisms
  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();

    return allMechanisms.filter((entry) => {
      // Category filter
      if (selectedFilter === 'ANIMATED') {
        if (!entry.visuals || entry.visuals.length === 0) return false;
      } else if (selectedFilter === 'LINKAGE') {
        const isLinkage = entry.families.some(f => f.toLowerCase().includes('linkage') || f.toLowerCase().includes('bar') || f.toLowerCase().includes('slider'));
        if (!isLinkage) return false;
      } else if (selectedFilter === 'GEAR') {
        const isGear = entry.families.some(f => f.toLowerCase().includes('gear'));
        if (!isGear) return false;
      } else if (selectedFilter === 'PULLEY') {
        const isPulley = entry.families.some(f => f.toLowerCase().includes('pulley') || f.toLowerCase().includes('belt'));
        if (!isPulley) return false;
      } else if (selectedFilter === 'CAM') {
        const isCam = entry.families.some(f => f.toLowerCase().includes('cam') || f.toLowerCase().includes('escapement'));
        if (!isCam) return false;
      }

      // Search term filter
      if (term) {
        const matchesId = entry.id.toLowerCase().includes(term);
        const matchesTitle = entry.title.toLowerCase().includes(term);
        const matchesFamily = entry.families.some(f => f.toLowerCase().includes(term));
        if (!matchesId && !matchesTitle && !matchesFamily) return false;
      }

      return true;
    });
  }, [allMechanisms, searchTerm, selectedFilter]);

  // Pagination
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const currentPage = Math.min(page, totalPages);
  const currentEntries = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, currentPage]);

  const handleFilterChange = (filter: typeof selectedFilter) => {
    setSelectedFilter(filter);
    setPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Intro section */}
      <div className="mb-8 border-b border-ink-light/20 pb-6">
        <h2 className="text-3xl font-bold font-serif mb-2">Computational Atlas of Mechanisms</h2>
        <p className="text-ink-light text-sm max-w-2xl">
          1476 historical entries based on Gardner D. Hiscox (1899). Over 1000 mechanisms reconstructed as live mathematical kinematic models.
        </p>
      </div>

      {/* Filter and search controls */}
      <div className="mb-8 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          <button
            onClick={() => handleFilterChange('ANIMATED')}
            className={`px-3 py-1.5 border transition-all ${
              selectedFilter === 'ANIMATED'
                ? 'bg-ink text-paper border-ink font-bold'
                : 'bg-white border-ink-light/30 hover:border-ink text-ink'
            }`}
          >
            Animated (1007)
          </button>
          <button
            onClick={() => handleFilterChange('ALL')}
            className={`px-3 py-1.5 border transition-all ${
              selectedFilter === 'ALL'
                ? 'bg-ink text-paper border-ink font-bold'
                : 'bg-white border-ink-light/30 hover:border-ink text-ink'
            }`}
          >
            All Corpus (1476)
          </button>
          <button
            onClick={() => handleFilterChange('LINKAGE')}
            className={`px-3 py-1.5 border transition-all ${
              selectedFilter === 'LINKAGE'
                ? 'bg-ink text-paper border-ink font-bold'
                : 'bg-white border-ink-light/30 hover:border-ink text-ink'
            }`}
          >
            Linkages
          </button>
          <button
            onClick={() => handleFilterChange('GEAR')}
            className={`px-3 py-1.5 border transition-all ${
              selectedFilter === 'GEAR'
                ? 'bg-ink text-paper border-ink font-bold'
                : 'bg-white border-ink-light/30 hover:border-ink text-ink'
            }`}
          >
            Gears
          </button>
          <button
            onClick={() => handleFilterChange('PULLEY')}
            className={`px-3 py-1.5 border transition-all ${
              selectedFilter === 'PULLEY'
                ? 'bg-ink text-paper border-ink font-bold'
                : 'bg-white border-ink-light/30 hover:border-ink text-ink'
            }`}
          >
            Pulleys
          </button>
          <button
            onClick={() => handleFilterChange('CAM')}
            className={`px-3 py-1.5 border transition-all ${
              selectedFilter === 'CAM'
                ? 'bg-ink text-paper border-ink font-bold'
                : 'bg-white border-ink-light/30 hover:border-ink text-ink'
            }`}
          >
            Cams
          </button>
        </div>

        {/* Search Input */}
        <div className="w-full md:w-64">
          <input
            type="text"
            placeholder="Search mechanisms..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full px-3 py-1.5 text-sm bg-white border border-ink-light/30 focus:border-ink focus:outline-none font-serif shadow-sm"
          />
        </div>
      </div>

      {/* Counter */}
      <div className="text-xs font-mono text-ink-light mb-4 flex justify-between items-center">
        <span>Showing {filtered.length} entries (Page {currentPage} of {totalPages})</span>
      </div>

      {/* Mechanism Cards Grid */}
      {currentEntries.length === 0 ? (
        <div className="p-12 text-center text-ink-light bg-white border border-ink-light/20 my-8">
          No mechanisms match your query.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {currentEntries.map((entry) => (
            <Link
              key={entry.id}
              to={`/mechanisms/${entry.id}`}
              className="group block bg-white border border-ink-light/20 shadow-sm hover:shadow-md hover:border-ink transition-all duration-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Live Animated Canvas/SVG Preview */}
                <MechanismThumbnail def={entry} />

                {/* Card Header & Title */}
                <div className="p-4">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-ink-light font-mono text-xs">{entry.id}</span>
                    {entry.fidelity && (
                      <span className="text-[9px] font-mono uppercase bg-paper px-1.5 py-0.5 text-ink-light/80">
                        {entry.fidelity.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-base leading-snug group-hover:text-accent transition-colors line-clamp-2">
                    {entry.title}
                  </h3>
                </div>
              </div>

              {/* Card Footer Tags */}
              <div className="px-4 pb-4 pt-1 flex flex-wrap gap-1.5">
                {entry.families && entry.families.length > 0 ? (
                  entry.families.slice(0, 3).map((f) => (
                    <span
                      key={f}
                      className="text-[10px] uppercase tracking-wider bg-paper px-2 py-0.5 text-ink-light"
                    >
                      {f}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] italic text-ink-light/60">unclassified</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-12 flex justify-center items-center gap-3 font-mono text-xs">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage <= 1}
            className="px-4 py-2 bg-white border border-ink-light/30 hover:border-ink disabled:opacity-40 disabled:hover:border-ink-light/30 transition-all"
          >
            ← Previous
          </button>
          
          <span className="px-3 py-2 text-ink-light">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage >= totalPages}
            className="px-4 py-2 bg-white border border-ink-light/30 hover:border-ink disabled:opacity-40 disabled:hover:border-ink-light/30 transition-all"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
