'use client';

import React, { useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { addSpots } from '@/lib/dbActions';
import LocationPickerWrapper, { type LatLng } from '@/components/spots/LocationPickerWrapper';
import styles from './AddSpotForm.module.css';

const COVERAGE_OPTIONS = [
  { value: 'INDOOR', label: 'Indoor' },
  { value: 'OUTDOOR', label: 'Outdoor' },
  { value: 'OUTDOOR_COVERED', label: 'Outdoor with Coverage' },
] as const;

const REQUIRED_AMENITIES = [
  { name: 'outlets', label: 'Has Outlets?' },
  { name: 'foodAllowed', label: 'Allows Food/Drink?' },
  { name: 'microwave', label: 'Has a Microwave?' },
  { name: 'groupstudy', label: 'Is Group Study Allowed?' },
] as const;

const OPTIONAL_AMENITIES = [
  { name: 'ac', label: 'Has AC?' },
  { name: 'printer', label: 'Has Printer?' },
  { name: 'computers', label: 'Has Computers?' },
  { name: 'whiteboard', label: 'Has Whiteboard?' },
  { name: 'projector', label: 'Has Projector?' },
  { name: 'chalkboard', label: 'Has Chalkboard?' },
  { name: 'windows', label: 'Has Windows?' },
  { name: 'tutors', label: 'Has TAs?' },
  { name: 'freePaper', label: 'Has Free Paper?' },
  { name: 'largeFormatPrinter', label: 'Has Large Format Printer?' },
] as const;

const ADJACENCY_FIELDS = [
  { name: 'nearBathroom', label: 'Near the Bathroom?' },
  { name: 'nearWaterFountain', label: 'Near a Water Fountain?' },
  { name: 'nearVendingMachine', label: 'Near a Vending Machine?' },
  { name: 'nearFoodStore', label: 'Near Food Store?' },
  { name: 'nearBusStop', label: 'Near TheBus Stop?' },
  { name: 'nearShuttle', label: 'Near the Rainbow Shuttle?' },
] as const;

// Photo limits; the server action enforces the same rules.
const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Field keys that can carry an inline validation error.
type FieldErrors = {
  name?: string;
  location?: string;
  coords?: string;
  coverage?: string;
  noiselvl?: string;
  images?: string;
};

type AddSpotFormProps = {
  /** Pin location passed in when the student clicked the study-spot map. */
  initialCoords?: LatLng | null;
};

/** Checks the chosen photo files before uploading; returns an error message or ''. */
function validatePhotos(data: FormData): string {
  const photos = data.getAll('images').filter((file): file is File => file instanceof File && file.size > 0);
  if (photos.length > MAX_PHOTOS) return `Upload no more than ${MAX_PHOTOS} photos.`;
  if (photos.some((photo) => !PHOTO_TYPES.includes(photo.type))) return 'Photos must be JPEG, PNG, WebP, or GIF images.';
  if (photos.some((photo) => photo.size > MAX_PHOTO_BYTES)) return 'Each photo must be 4 MB or smaller.';
  return '';
}

const AddSpotForm: React.FC<AddSpotFormProps> = ({ initialCoords = null }) => {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Admins can only approve a spot that has a location, so a pin is required.
  const [coords, setCoords] = useState<LatLng | null>(initialCoords);

  // Clear a single field's error as soon as the user fixes it.
  const clearError = (field: keyof FieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handlePick = (value: LatLng) => {
    setCoords(value);
    clearError('coords');
  };

  const handleReset = () => {
    setErrors({});
    setFormError('');
    setCoords(initialCoords);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const getText = (key: string) => {
      const value = data.get(key);
      return typeof value === 'string' ? value.trim() : '';
    };

    // Collect every problem so the student sees all of them at once.
    const nextErrors: FieldErrors = {};
    if (!getText('name')) nextErrors.name = 'Spot name is required.';
    if (!getText('location')) nextErrors.location = 'Location is required.';
    if (!coords) nextErrors.coords = 'Click the map to pin where this spot is.';
    if (!getText('coverage')) nextErrors.coverage = 'Please select a coverage type.';
    if (!getText('noiselvl')) nextErrors.noiselvl = 'Please select a noise level.';
    const photoError = validatePhotos(data);
    if (photoError) nextErrors.images = photoError;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !coords) {
      setFormError('Please fix the highlighted fields below before submitting.');
      // Wait for React to render the error styles, then scroll to the first one.
      setTimeout(() => {
        form.querySelector('.is-invalid')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 0);
      return;
    }

    setFormError('');
    data.set('lat', String(coords.lat));
    data.set('lng', String(coords.lng));

    setSubmitting(true);
    try {
      // On success the server action redirects to /spots/submitted.
      await addSpots(data);
    } catch {
      setFormError('Your spot could not be submitted. Please check the details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <Container className="py-4">
        <Row className="justify-content-center">
          <Col xs={12} md={8}>
            <Col className="mb-3">
              <span className={styles.eyebrow}>CONTRIBUTE</span>
              <h2 className={styles.heading}>Add a Spot</h2>
            </Col>

            <Card className={`rounded-0 ${styles.card}`}>
              <Card.Header className={`rounded-0 ${styles.header}`}>
                New Study Spot Details
              </Card.Header>

              <Card.Body>
                <Form onSubmit={handleSubmit} onReset={handleReset} noValidate>
                  {formError && <Alert variant="warning" className="rounded-0">{formError}</Alert>}

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">
                      Spot Name <span className={styles.required}>*</span>
                    </Form.Label>
                    <input
                      type="text"
                      name="name"
                      placeholder="e.g., Hamilton Quiet Zone"
                      className={`form-control rounded-0 ${errors.name ? 'is-invalid' : ''}`}
                      aria-invalid={errors.name ? true : undefined}
                      onChange={() => clearError('name')}
                      required
                    />
                    {errors.name && <div className="invalid-feedback d-block">{errors.name}</div>}
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Description</Form.Label>
                    <textarea
                      name="description"
                      rows={2}
                      placeholder="e.g., Quiet upper floor with individual carrels and natural light."
                      className="form-control rounded-0"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">
                      Location <span className={styles.required}>*</span>
                    </Form.Label>
                    <input
                      type="text"
                      name="location"
                      placeholder="e.g., Hamilton Library 3rd Floor"
                      className={`form-control rounded-0 ${errors.location ? 'is-invalid' : ''}`}
                      aria-invalid={errors.location ? true : undefined}
                      onChange={() => clearError('location')}
                      required
                    />
                    {errors.location && <div className="invalid-feedback d-block">{errors.location}</div>}
                  </Form.Group>

                  <Form.Group className="mb-3" data-field="coords">
                    <Form.Label className="fw-semibold">
                      Map Location <span className={styles.required}>*</span>
                    </Form.Label>
                    <div className={errors.coords ? 'is-invalid' : undefined}>
                      <LocationPickerWrapper value={coords} onChange={handlePick} />
                    </div>
                    {errors.coords && <div className="invalid-feedback d-block">{errors.coords}</div>}
                    <Form.Text className="d-block mt-1">
                      Your spot stays pending until an admin reviews and approves it.
                    </Form.Text>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">
                      Coverage <span className={styles.required}>*</span>
                    </Form.Label>
                    <Form.Select
                      name="coverage"
                      className={`rounded-0 ${errors.coverage ? 'is-invalid' : ''}`}
                      aria-invalid={errors.coverage ? true : undefined}
                      onChange={() => clearError('coverage')}
                      required
                      defaultValue=""
                    >
                      <option value="">Select coverage type...</option>
                      {COVERAGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </Form.Select>
                    {errors.coverage && <div className="invalid-feedback d-block">{errors.coverage}</div>}
                  </Form.Group>

                  <h6 className="fw-bold mt-4 mb-3">Required Amenities</h6>
                  <Row>
                    {REQUIRED_AMENITIES.map((field) => (
                      <Col xs={12} sm={6} key={field.name}>
                        <Form.Group className="mb-3">
                          <Form.Label className="fw-semibold">{field.label}</Form.Label>
                          <div>
                            {(['yes', 'no', 'unknown'] as const).map((option) => (
                              <Form.Check
                                inline
                                key={option}
                                type="radio"
                                id={`${field.name}-${option}`}
                                name={field.name}
                                value={option}
                                label={option.charAt(0).toUpperCase() + option.slice(1)}
                                defaultChecked={option === 'unknown'}
                              />
                            ))}
                          </div>
                        </Form.Group>
                      </Col>
                    ))}
                  </Row>

                  <h6 className="fw-bold mt-4 mb-3">Optional Amenities</h6>
                  <Row>
                    {OPTIONAL_AMENITIES.map((field) => (
                      <Col xs={12} sm={6} key={field.name}>
                        <Form.Group className="mb-3">
                          <Form.Label className="fw-semibold">{field.label}</Form.Label>
                          <div>
                            {(['yes', 'no', 'unknown'] as const).map((option) => (
                              <Form.Check
                                inline
                                key={option}
                                type="radio"
                                id={`${field.name}-${option}`}
                                name={field.name}
                                value={option}
                                label={option.charAt(0).toUpperCase() + option.slice(1)}
                                defaultChecked={option === 'unknown'}
                              />
                            ))}
                          </div>
                        </Form.Group>
                      </Col>
                    ))}
                  </Row>

                  <h6 className="fw-bold mt-4 mb-3">Nearby</h6>
                  <Row>
                    {ADJACENCY_FIELDS.map((field) => (
                      <Col xs={12} sm={6} key={field.name}>
                        <Form.Group className="mb-3">
                          <Form.Label className="fw-semibold">{field.label}</Form.Label>
                           <div>
                            {(['yes', 'no', 'unknown'] as const).map((option) => (
                              <Form.Check
                                inline
                                key={option}
                                type="radio"
                                id={`${field.name}-${option}`}
                                name={field.name}
                                value={option}
                                label={option.charAt(0).toUpperCase() + option.slice(1)}
                                defaultChecked={option === 'unknown'}
                              />
                            ))}
                          </div>
                        </Form.Group>
                      </Col>
                    ))}
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">
                      Noise Level <span className={styles.required}>*</span>
                    </Form.Label>
                    <Form.Select
                      name="noiselvl"
                      defaultValue=""
                      className={`rounded-0 ${errors.noiselvl ? 'is-invalid' : ''}`}
                      aria-invalid={errors.noiselvl ? true : undefined}
                      onChange={() => clearError('noiselvl')}
                      required
                    >
                      <option value="">Select noise level...</option>
                      <option value={1}>1 - Whisper (leaves rustling, AC hum)</option>
                      <option value={2}>2 - Quiet (soft conversation)</option>
                      <option value={3}>3 - Moderate (normal talking)</option>
                      <option value={4}>4 - Loud (busy cafe, group chatter)</option>
                      <option value={5}>5 - Very Loud (construction, lawnmower)</option>
                    </Form.Select>
                    {errors.noiselvl && <div className="invalid-feedback d-block">{errors.noiselvl}</div>}
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Photos</Form.Label>
                    <input
                      type="file"
                      name="images"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      multiple
                      className={`form-control rounded-0 ${errors.images ? 'is-invalid' : ''}`}
                      aria-invalid={errors.images ? true : undefined}
                      onChange={() => clearError('images')}
                    />
                    {errors.images && <div className="invalid-feedback d-block">{errors.images}</div>}
                    <Form.Text>Upload up to 5 JPEG, PNG, WebP, or GIF images (4 MB each).</Form.Text>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Comments / Notes</Form.Label>
                    <textarea
                      name="comments"
                      rows={3}
                      placeholder="Any additional notes about this spot..."
                      className="form-control rounded-0"
                    />
                  </Form.Group>

                  <Form.Group className="form-group">
                    <Row className="pt-3">
                      <Col>
                        <Button type="submit" className={`rounded-0 w-100 ${styles.submitBtn}`} disabled={submitting}>
                          {submitting ? 'Submitting...' : 'Submit'}
                        </Button>
                      </Col>
                      <Col>
                        <Button type="reset" className={`rounded-0 w-100 ${styles.resetBtn}`} disabled={submitting}>
                          Reset
                        </Button>
                      </Col>
                    </Row>
                  </Form.Group>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default AddSpotForm;
