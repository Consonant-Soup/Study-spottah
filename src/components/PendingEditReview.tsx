'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Spot, SpotEditImage, SpotEditRequest } from '@prisma/client';
import { approveSpotEdit, rejectSpotEdit } from '@/lib/dbActions';
import { toSlug } from '@/components/spots/spotHelpers';
import styles from './PendingSpotReview.module.css';

type EditRequestWithSpot = SpotEditRequest & {
  spot: Spot;
  submittedBy: { email: string } | null;
  images: SpotEditImage[];
};

const DIFF_FIELDS: { key: keyof Spot & keyof SpotEditRequest; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'description', label: 'Description' },
  { key: 'location', label: 'Location' },
  { key: 'coverage', label: 'Coverage' },
  { key: 'noiselvl', label: 'Noise Level' },
  { key: 'outlets', label: 'Outlets' },
  { key: 'foodAllowed', label: 'Food/Drink Allowed' },
  { key: 'microwave', label: 'Microwave' },
  { key: 'groupstudy', label: 'Group Study' },
  { key: 'ac', label: 'AC' },
  { key: 'printer', label: 'Printer' },
  { key: 'computers', label: 'Computers' },
  { key: 'whiteboard', label: 'Whiteboard' },
  { key: 'projector', label: 'Projector' },
  { key: 'chalkboard', label: 'Chalkboard' },
  { key: 'windows', label: 'Windows' },
  { key: 'tutors', label: 'TAs' },
  { key: 'freePaper', label: 'Free Paper' },
  { key: 'largeFormatPrinter', label: 'Large Format Printer' },
  { key: 'nearBathroom', label: 'Near Bathroom' },
  { key: 'nearWaterFountain', label: 'Near Water Fountain' },
  { key: 'nearVendingMachine', label: 'Near Vending Machine' },
  { key: 'nearFoodStore', label: 'Near Food Store' },
  { key: 'nearBusStop', label: 'Near Bus Stop' },
  { key: 'nearShuttle', label: 'Near Shuttle' },
  { key: 'comments', label: 'Notes' },
];

export default function PendingEditReview({ request }: { request: EditRequestWithSpot }) {
  const [submittingAction, setSubmittingAction] = useState<'approving' | 'rejecting' | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (dismissed) {
    return null;
  }

  const isBusy = submittingAction !== null;

  const changes = DIFF_FIELDS.filter(
    ({ key }) => String(request.spot[key] ?? '') !== String(request[key] ?? '')
  );

  const handleApprove = async () => {
    setError(null);
    setSubmittingAction('approving');
    try {
      await approveSpotEdit(request.id);
      setDismissed(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve edit.');
      setSubmittingAction(null);
    }
  };

  const handleReject = async () => {
    setError(null);
    setSubmittingAction('rejecting');
    try {
      await rejectSpotEdit(request.id);
      setDismissed(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject edit.');
      setSubmittingAction(null);
    }
  };

  return (
    <article
      className={styles.card}
      aria-label={`Review reported changes for ${request.spot.name}`}
      style={{ opacity: isBusy ? 0.65 : 1, transition: 'opacity 0.15s ease' }}
    >
      <div className={styles.cardHeader}>
        <div>
          <span className={styles.eyebrow}>REPORTED EDIT · #{request.id} (SPOT #{request.spotId})</span>
          <h3>{request.spot.name}</h3>
          <p>
            Submitted {new Date(request.createdAt).toLocaleDateString('en-US')} by{' '}
            {request.submittedBy?.email ?? 'Unknown user'}
          </p>
        </div>
        <span className={styles.status}>PENDING EDIT</span>
      </div>

      {request.reason && (
        <p className={styles.hint} style={{ margin: '18px 22px 0', border: '1px solid #333' }}>
          <strong>Reason for edit:</strong> {request.reason}
        </p>
      )}

      <h4 className={styles.sectionTitle}>Proposed changes</h4>
      {changes.length > 0 ? (
        <ul style={{ margin: '0 22px 22px', paddingLeft: '20px', fontSize: '0.92rem' }}>
          {changes.map(({ key, label }) => (
            <li key={key} style={{ marginBottom: '6px' }}>
              <strong>{label}:</strong>{' '}
              <span style={{ textDecoration: 'line-through', opacity: 0.65 }}>
                {String(request.spot[key] ?? 'None')}
              </span>{' '}
              → <strong>{String(request[key] ?? 'None')}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ margin: '0 22px 22px', fontSize: '0.9rem', color: '#444' }}>
          No field values differ from the current spot.
        </p>
      )}

      {request.images.length > 0 && (
        <div style={{ margin: '0 22px 22px' }}>
          <h4 className={styles.sectionTitle} style={{ marginLeft: 0 }}>
            Proposed photos ({request.images.length})
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
            {request.images.map((image, index) => (
              // eslint-disable-next-line @next/next/no-img-element -- image bytes are served by the edit image route
              <img
                key={image.id}
                src={`/api/spots/edit-requests/${request.id}/images/${image.id}`}
                alt={`Proposed photo ${index + 1} for ${request.spot.name}`}
                style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', border: '1px solid #333' }}
              />
            ))}
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <div className={styles.actions}>
        <span>Approving applies these updates directly to the published spot.</span>
        <div className={styles.buttonGroup}>
          <Link
            className={`${styles.actionButton} ${styles.viewButton}`}
            href={`/spots/${toSlug(request.spot.name)}`}
          >
            View
          </Link>
          <button
            className={`${styles.actionButton} ${styles.approveButton}`}
            type="button"
            disabled={isBusy}
            onClick={handleApprove}
          >
            {submittingAction === 'approving' ? 'Processing…' : 'Approve'}
          </button>
          <button
            className={`${styles.actionButton} ${styles.deleteButton}`}
            type="button"
            disabled={isBusy}
            onClick={handleReject}
          >
            {submittingAction === 'rejecting' ? 'Processing…' : 'Reject'}
          </button>
        </div>
      </div>
    </article>
  );
}
