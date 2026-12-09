'use client';

import { useState, useMemo } from 'react';
import type { Spot } from '@prisma/client';
import SpotsToolbar from './SpotsToolbar';
import StudySpotsMapWrapper from './StudySpotsMapWrapper';
import StudySpotsList from './StudySpotsList';
import { getSpotTags } from './spotHelpers';
import type { SpotsView } from './SpotsToolbar';
import styles from './SpotsSection.module.css';

type SpotsSectionProps = {
  spots: Spot[];
  /** Called when a spot is picked from the list or a map popup's action button. */
  onSpotSelect?: (spot: Spot) => void;
  /** Label for the map popup's action button (defaults to "Select this spot"). */
  selectLabel?: string;
  /** Lets students click an empty part of the map to suggest a new spot. */
  allowSuggest?: boolean;
};

export default function SpotsSection({
  spots,
  onSpotSelect,
  selectLabel = 'Select this spot',
  allowSuggest = false,
}: SpotsSectionProps) {
  const [view, setView] = useState<SpotsView>('map');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const filteredSpots = useMemo(() => {
    if (activeFilters.length === 0) return spots;
    return spots.filter((spot) => {
      const tags = getSpotTags(spot);
      // AND logic: a spot must match every active filter, not just one.
      return activeFilters.every((tag) => tags.includes(tag));
    });
  }, [spots, activeFilters]);

  return (
    <div className={styles.section}>
      <SpotsToolbar
        view={view}
        onViewChange={setView}
        activeFilters={activeFilters}
        onFilterChange={setActiveFilters}
      />

      <div className={styles.content}>
        {view === 'map'
          ? (
            <StudySpotsMapWrapper
              spots={filteredSpots}
              spotAction={onSpotSelect ? { label: selectLabel, onSelect: onSpotSelect } : undefined}
              allowSuggest={allowSuggest}
            />
          )
          : <StudySpotsList spots={filteredSpots} onSpotSelect={onSpotSelect} />}
      </div>
      {allowSuggest && view === 'map' && (
        <p className={styles.suggestHint}>
          Don&apos;t see your spot? Click any empty part of the map to suggest a new one for admin review.
        </p>
      )}
    </div>
  );
}
