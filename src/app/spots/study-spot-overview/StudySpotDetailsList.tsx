'use client';

import type { Spot } from '@prisma/client';
import { getNoiseNumber, noiseLabel } from '@/components/spots/spotHelpers';
import styles from './page.module.css';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

const coverageLabel = (c: string) => {
  if (c === 'OUTDOOR_COVERED') return 'Outdoor (Covered)';
  return c.charAt(0) + c.slice(1).toLowerCase();
};

type FieldDescriptor = { key: string; label: string };

type GroupedFields = {
  yes: FieldDescriptor[];
  no: FieldDescriptor[];
  unknown: FieldDescriptor[];
};

/**
 * Bucket a set of yes/no/unknown fields by their answer on a given spot.
 * Shared by every descriptor group (amenities, nearby) so the
 * known-vs-unknown / yes-vs-no grouping lives in exactly one place.
 *   known   = yes (available) + no (not available)
 *   unknown = not reported yet
 */
function groupByAnswer(spot: Spot, fields: readonly FieldDescriptor[]): GroupedFields {
  const groups: GroupedFields = { yes: [], no: [], unknown: [] };
  fields.forEach((f) => {
    const value = (spot as Record<string, unknown>)[f.key];
    if (value === 'yes') groups.yes.push(f);
    else if (value === 'no') groups.no.push(f);
    else groups.unknown.push(f);
  });
  return groups;
}

const AMENITY_FIELDS = [
  { key: 'outlets', label: 'Outlets' },
  { key: 'foodAllowed', label: 'Food/Drink Allowed' },
  { key: 'microwave', label: 'Microwave' },
  { key: 'groupstudy', label: 'Group Study' },
  { key: 'ac', label: 'AC' },
  { key: 'printer', label: 'Printer' },
  { key: 'computers', label: 'Computers' },
  { key: 'whiteboard', label: 'Whiteboard' },
  { key: 'projector', label: 'Projector w/ HDMI' },
  { key: 'chalkboard', label: 'Chalkboard' },
  { key: 'windows', label: 'Windows' },
  { key: 'tutors', label: 'TAs' },
  { key: 'freePaper', label: 'Free Paper' },
  { key: 'largeFormatPrinter', label: 'Large Format Printer' },
] as const;

const NEARBY_FIELDS = [
  { key: 'nearBathroom', label: 'Bathroom' },
  { key: 'nearWaterFountain', label: 'Water Fountain' },
  { key: 'nearVendingMachine', label: 'Vending Machine' },
  { key: 'nearFoodStore', label: 'Food Store' },
  { key: 'nearBusStop', label: 'TheBus Stop' },
  { key: 'nearShuttle', label: 'Rainbow Shuttle' },
] as const;

/**
 * Renders one category (e.g. "Amenities", "Nearby") grouped by answer:
 * Available (yes) and Not available (no) lead, with the de-emphasized
 * "Not reported" (unknown) bucket last. Empty buckets are omitted.
 */
function AnswerGroupedSection({
  title,
  spot,
  fields,
}: {
  title: string;
  spot: Spot;
  fields: readonly FieldDescriptor[];
}) {
  const groups = groupByAnswer(spot, fields);

  const renderBucket = (
    items: FieldDescriptor[],
    icon: string,
    label: string,
    groupClass: string,
  ) => {
    if (items.length === 0) return null;
    return (
      <div className={`${styles.answerGroup} ${groupClass}`}>
        <p className={styles.answerGroupHead}>
          <span className={styles.answerIcon} aria-hidden="true">{icon}</span>
          {label}
          <span className={styles.answerCount}>{items.length}</span>
        </p>
        <ul className={styles.chipList}>
          {items.map((f) => (
            <li key={f.key} className={styles.chip}>{f.label}</li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className={styles.sectionBlock}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      <div className={styles.answerGroups}>
        {renderBucket(groups.yes, '✓', 'Available', styles.answerYes)}
        {renderBucket(groups.no, '✕', 'Not available', styles.answerNo)}
        {renderBucket(groups.unknown, '?', 'Not reported', styles.answerUnknown)}
      </div>
    </div>
  );
}

type StudySpotDetailsListProps = {
  spots: Spot[];
  compact?: boolean;
};

export default function StudySpotDetailsList({ spots, compact }: StudySpotDetailsListProps) {
  const router = useRouter();
  const { status } = useSession();

  const handleReportClick = (spotId: number) => {
    const targetUrl = `/spots/study-spot-overview/${spotId}/edit`;
    if (status === 'unauthenticated') {
      router.push(`/auth/signin?callbackUrl=${encodeURIComponent(targetUrl)}`);
      return;
    }
    router.push(targetUrl);
  };
  return (
    <div className={styles.spotList}>
      {spots.map((spot) => {
        const noise = getNoiseNumber(spot);
        return (
          <article className={styles.spotCard} key={spot.id}>
            {/* Header */}
            <header className={styles.spotHeader}>
              {compact ? (
                <>
                  <p className={styles.spotNumber}>Study spot details</p>
                  <div className={styles.spotMeta}>
                    <span className={styles.badge}>{coverageLabel(spot.coverage)}</span>
                    {spot.location && <span className={styles.location}>{spot.location}</span>}
                  </div>
                </>
              ) : (
                <>
                  <p className={styles.spotNumber}>Study spot #{spot.id}</p>
                  <h2>{spot.name}</h2>
                  {spot.description && <p>{spot.description}</p>}
                  <div className={styles.spotMeta}>
                    <span className={styles.badge}>{coverageLabel(spot.coverage)}</span>
                    {spot.location && <span className={styles.location}>{spot.location}</span>}
                  </div>
                </>
              )}
            </header>

            {/* Noise Level */}
            <div className={styles.sectionBlock}>
              <h3 className={styles.sectionTitle}>Noise Level</h3>
              <div className={styles.noiseRow}>
                <div className={styles.noiseBar}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`${styles.noiseSegment} ${i <= noise ? styles.noiseActive : ''}`}
                    />
                  ))}
                </div>
                <span>{noise}/5 &mdash; {noiseLabel(noise)}</span>
              </div>
            </div>

            {/* Amenities — grouped by answer (Available / Not available / Not reported) */}
            <AnswerGroupedSection title="Amenities" spot={spot} fields={AMENITY_FIELDS} />

            {/* Nearby — grouped by answer (Available / Not available / Not reported) */}
            <AnswerGroupedSection title="Nearby" spot={spot} fields={NEARBY_FIELDS} />

            {/* Image */}
            {spot.imageUrl && (
              <div className={styles.sectionBlock}>
                <h3 className={styles.sectionTitle}>Photo</h3>
                {/* eslint-disable-next-line @next/next/no-img-element -- spot photos are arbitrary remote URLs; next/image would require per-domain config */}
                <img
                  src={spot.imageUrl}
                  alt={spot.name}
                  className={styles.spotImage}
                />
              </div>
            )}

            {/* Comments */}
            {spot.comments && (
              <div className={styles.sectionBlock}>
                <h3 className={styles.sectionTitle}>Notes</h3>
                <p className={styles.comments}>{spot.comments}</p>
              </div>
            )}

            <div style={{ marginTop: '0.75rem' }}>
              <button
                type="button"
                className={styles.reportButton}
                onClick={() => handleReportClick(spot.id)}
              >
                Report Changes
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
