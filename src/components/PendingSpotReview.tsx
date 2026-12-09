'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Spot } from '@prisma/client';
import {
  approvePendingSpot,
  deleteApprovedSpot,
  editApprovedSpot,
  rejectPendingSpot,
  savePendingSpot,
} from '@/app/dashboard/actions';
import { toSlug } from '@/components/spots/spotHelpers';
import LocationPickerWrapper, { type LatLng } from '@/components/spots/LocationPickerWrapper';
import styles from './PendingSpotReview.module.css';

// Round map-picked coordinates to a sensible precision for the lat/lng fields.
const roundCoord = (n: number) => Math.round(n * 1e6) / 1e6;

const AMENITIES = [
  { key: 'outlets', label: 'Outlets' },
  { key: 'foodAllowed', label: 'Food and drinks allowed' },
  { key: 'microwave', label: 'Microwave' },
  { key: 'groupstudy', label: 'Group study' },
  { key: 'ac', label: 'Air conditioning' },
  { key: 'printer', label: 'Printer' },
  { key: 'computers', label: 'Computers' },
  { key: 'whiteboard', label: 'Whiteboard' },
  { key: 'projector', label: 'Projector' },
  { key: 'chalkboard', label: 'Chalkboard' },
  { key: 'windows', label: 'Windows' },
  { key: 'tutors', label: 'Tutors / TAs' },
  { key: 'freePaper', label: 'Free paper' },
  { key: 'largeFormatPrinter', label: 'Large-format printer' },
  { key: 'nearBathroom', label: 'Near restroom' },
  { key: 'nearWaterFountain', label: 'Near water fountain' },
  { key: 'nearVendingMachine', label: 'Near vending machine' },
  { key: 'nearFoodStore', label: 'Near food store' },
  { key: 'nearBusStop', label: 'Near TheBus stop' },
  { key: 'nearShuttle', label: 'Near Rainbow Shuttle' },
] as const;

const NOISE_LEVELS = [
  { value: 'LEVEL_1', label: '1 — Whisper quiet' },
  { value: 'LEVEL_2', label: '2 — Quiet conversations' },
  { value: 'LEVEL_3', label: '3 — Moderate talking' },
  { value: 'LEVEL_4', label: '4 — Loud' },
  { value: 'LEVEL_5', label: '5 — Very loud' },
] as const;

type Mode = 'pending' | 'approved';

export default function PendingSpotReview({ spot, mode }: { spot: Spot; mode: Mode }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const approved = mode === 'approved';
  // Pending rows start expanded so admins see what needs review.
  const [open, setOpen] = useState(mode === 'pending');

  // Latitude/longitude are kept as strings so the fields stay submittable even
  // mid-edit; the map and the number inputs both write to these.
  const [latStr, setLatStr] = useState(spot.lat != null ? String(spot.lat) : '');
  const [lngStr, setLngStr] = useState(spot.lng != null ? String(spot.lng) : '');

  // The picker only shows a pin when both coordinates are valid numbers.
  const latNum = Number(latStr);
  const lngNum = Number(lngStr);
  const pickerValue: LatLng | null =
    latStr !== '' && lngStr !== '' && Number.isFinite(latNum) && Number.isFinite(lngNum)
      ? { lat: latNum, lng: lngNum }
      : null;

  const handlePick = (value: LatLng) => {
    setLatStr(String(roundCoord(value.lat)));
    setLngStr(String(roundCoord(value.lng)));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const approve = !approved && submitter?.value === 'approve';
    const data = new FormData(event.currentTarget);
    setError('');
    setMessage('');

    startTransition(async () => {
      try {
        const result = approved
          ? await editApprovedSpot(data)
          : approve
            ? await approvePendingSpot(data)
            : await savePendingSpot(data);
        if (!result.ok) {
          setError(result.error ?? 'Could not save changes.');
          return;
        }
        setMessage(approve ? 'Spot approved.' : 'Changes saved.');
        router.refresh();
      } catch {
        setError('Could not save changes. Please try again.');
      }
    });
  };

  const handleStatus = (action: 'reject' | 'delete') => {
    const question = action === 'reject'
      ? `Reject "${spot.name}"? The submission will be retained as rejected.`
      : `Permanently delete "${spot.name}"? This cannot be undone.`;
    if (!window.confirm(question)) return;
    setError('');
    setMessage('');
    startTransition(async () => {
      try {
        const result = action === 'reject'
          ? await rejectPendingSpot(spot.id)
          : await deleteApprovedSpot(spot.id);
        if (!result.ok) {
          setError(result.error ?? `Could not ${action} spot.`);
          return;
        }
        setMessage(action === 'reject' ? 'Submission rejected.' : 'Spot deleted.');
        router.refresh();
      } catch {
        setError(`Could not ${action} spot.`);
      }
    });
  };

  return (
    <details className={styles.card} open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className={styles.summary}>
        <div className={styles.rowCell}>
          <span className={styles.headerLabel}>Spot name</span>
          <strong>{spot.name}</strong>
        </div>
        <div className={styles.rowCell}>
          <span className={styles.headerLabel}>Title / location</span>
          <span>{spot.location || 'No location entered yet'}</span>
        </div>
        <div className={styles.rowCell}>
          <span className={styles.headerLabel}>Status</span>
          <span className={`${styles.status} ${approved ? styles.approvedStatus : styles.pendingStatus}`}>
            {approved ? 'APPROVED' : 'PENDING'}
          </span>
        </div>
        <div className={styles.dropdownCell}>Edit ▼</div>
      </summary>

      <form className={styles.form} onSubmit={handleSubmit} aria-label={`${approved ? 'Edit' : 'Review'} ${spot.name}`}>
        <div className={styles.metaRow}>
          <span className={styles.eyebrow}>{approved ? 'PUBLISHED' : 'PENDING REVIEW'} · #{spot.id}</span>
          <p>Submitted {new Date(spot.createdAt).toLocaleDateString('en-US')}</p>
        </div>
        <span className={`${styles.status} ${approved ? styles.approvedStatus : ''}`}>{approved ? 'APPROVED' : 'PENDING'}</span>
      </form>
      <input type="hidden" name="spotId" value={spot.id} />
      <div className={styles.grid}>
        <label className={styles.full}>Spot name *
          <input name="name" required maxLength={160} defaultValue={spot.name} />
        </label>
        <label className={styles.full}>Description
          <textarea name="description" rows={2} defaultValue={spot.description ?? ''} />
        </label>
        <label className={styles.full}>Location (building, floor, landmark)
          <input name="location" defaultValue={spot.location ?? ''} />
        </label>
        <label>Latitude {approved ? '*' : '(required for approval)'}
          <input name="lat" type="number" required={approved} step="any" min={-90} max={90} defaultValue={spot.lat ?? ''} placeholder="21.2984" />
        </label>
        <label>Longitude {approved ? '*' : '(required for approval)'}
          <input name="lng" type="number" required={approved} step="any" min={-180} max={180} defaultValue={spot.lng ?? ''} placeholder="-157.8180" />
        </label>
        <p className={styles.hint}>Verify the exact coordinates of this study spot before publishing or moving its map pin.</p>
        <label>Coverage *
          <select name="coverage" defaultValue={spot.coverage} required>
            <option value="INDOOR">Indoor</option>
            <option value="OUTDOOR">Outdoor</option>
            <option value="OUTDOOR_COVERED">Outdoor, covered</option>
          </select>
        </label>
        <label>Noise level *
          <select name="noiselvl" defaultValue={spot.noiselvl} required>
            {NOISE_LEVELS.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
          </select>
        </label>
        <label className={styles.full}>Image URL
          <input name="imageUrl" type="url" defaultValue={spot.imageUrl ?? ''} placeholder="https://..." />
        </label>
        <label className={styles.full}>Additional notes
          <textarea name="comments" rows={2} defaultValue={spot.comments ?? ''} />
        </label>
      </div>
      <h4 className={styles.sectionTitle}>Amenities and nearby resources</h4>
      <div className={styles.amenities}>
        {AMENITIES.map(({ key, label }) => (
          <div key={key} className={styles.amenityGroup}>
            <span className={styles.amenityLabel}>{label}</span>
            <div className={styles.radioRow}>
              {(['yes', 'no', 'unknown'] as const).map((option) => (
                <label key={option} className={styles.radioOption}>
                  <input
                    type="radio"
                    name={key}
                    value={option}
                    defaultChecked={spot[key] === option}
                  />
                  <span>{option.charAt(0).toUpperCase() + option.slice(1)}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {message && <p role="status" className={styles.success}>{message}</p>}
      <div className={styles.actions}>
        <span>{approved ? 'Edits keep this spot approved.' : 'You can save a pending draft without approving.'}</span>
        <div className={styles.buttonGroup}>
          {approved && <Link className={`${styles.actionButton} ${styles.viewButton}`} href={`/spots/${toSlug(spot.name)}`}>View</Link>}
          <button className={`${styles.actionButton} ${styles.saveButton}`} type="submit" value="save" disabled={busy}>{busy ? 'Working…' : 'Save edits'}</button>
          {approved ? (
            <button className={`${styles.actionButton} ${styles.deleteButton}`} type="button" disabled={busy} onClick={() => handleStatus('delete')}>Delete</button>
          ) : (
            <>
              <button className={`${styles.actionButton} ${styles.approveButton}`} type="submit" value="approve" disabled={busy}>Approve</button>
              <button className={`${styles.actionButton} ${styles.deleteButton}`} type="button" disabled={busy} onClick={() => handleStatus('reject')}>Reject</button>
            </>
          )}
        </div>
        <input type="hidden" name="spotId" value={spot.id} />
        <div className={styles.grid}>
          <label className={styles.full}>Spot name *
            <input name="name" required maxLength={160} defaultValue={spot.name} />
          </label>
          <label className={styles.full}>Description
            <textarea name="description" rows={2} defaultValue={spot.description ?? ''} />
          </label>
          <label className={styles.full}>Location (building, floor, landmark)
            <input name="location" defaultValue={spot.location ?? ''} />
          </label>
          {/* Only mount the map while the row is open: Leaflet can't size itself inside a closed <details>. */}
          {open && (
            <div className={styles.full}>
              <LocationPickerWrapper value={pickerValue} onChange={handlePick} />
            </div>
          )}
          <label>Latitude {approved ? '*' : '(required for approval)'}
            <input
              name="lat"
              type="number"
              required={approved}
              step="any"
              min={-90}
              max={90}
              value={latStr}
              onChange={(e) => setLatStr(e.target.value)}
              placeholder="21.2984"
            />
          </label>
          <label>Longitude {approved ? '*' : '(required for approval)'}
            <input
              name="lng"
              type="number"
              required={approved}
              step="any"
              min={-180}
              max={180}
              value={lngStr}
              onChange={(e) => setLngStr(e.target.value)}
              placeholder="-157.8180"
            />
          </label>
          <p className={styles.hint}>Click the map to drop or move the pin, or type exact coordinates. Verify them before publishing.</p>
          <label>Coverage *
            <select name="coverage" defaultValue={spot.coverage} required>
              <option value="INDOOR">Indoor</option>
              <option value="OUTDOOR">Outdoor</option>
              <option value="OUTDOOR_COVERED">Outdoor, covered</option>
            </select>
          </label>
          <label>Noise level *
            <select name="noiselvl" defaultValue={spot.noiselvl} required>
              {NOISE_LEVELS.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
            </select>
          </label>
          <label className={styles.full}>Image URL
            <input name="imageUrl" type="url" defaultValue={spot.imageUrl ?? ''} placeholder="https://..." />
          </label>
          <label className={styles.full}>Additional notes
            <textarea name="comments" rows={2} defaultValue={spot.comments ?? ''} />
          </label>
        </div>
        <h4 className={styles.sectionTitle}>Amenities and nearby resources</h4>
        <div className={styles.amenities}>
          {AMENITIES.map(({ key, label }) => (
            <label key={key}>{label}
              <select name={key} defaultValue={spot[key]}>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="unknown">Unknown</option>
              </select>
            </label>
          ))}
        </div>
        {error && <p role="alert" className={styles.error}>{error}</p>}
        {message && <p role="status" className={styles.success}>{message}</p>}
        <div className={styles.actions}>
          <span>{approved ? 'Edits keep this spot approved.' : 'You can save a pending draft without approving.'}</span>
          <div className={styles.buttonGroup}>
            {approved && <Link className={`${styles.actionButton} ${styles.viewButton}`} href={`/spots/${toSlug(spot.name)}`}>View</Link>}
            <button className={`${styles.actionButton} ${styles.saveButton}`} type="submit" value="save" disabled={busy}>{busy ? 'Working…' : approved ? 'Edit' : 'Save'}</button>
            {approved ? (
              <button className={`${styles.actionButton} ${styles.deleteButton}`} type="button" disabled={busy} onClick={() => handleStatus('delete')}>Delete</button>
            ) : (
              <>
                <button className={`${styles.actionButton} ${styles.approveButton}`} type="submit" value="approve" disabled={busy}>Approve</button>
                <button className={`${styles.actionButton} ${styles.deleteButton}`} type="button" disabled={busy} onClick={() => handleStatus('reject')}>Deny</button>
              </>
            )}
          </div>
        </div>  
        </div>
    </details>
  );
}
