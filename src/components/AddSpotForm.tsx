'use client';

import React, { useRef, useState } from 'react';
import { Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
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
  { name: 'computers', label: 'Has Computer Access?' },
  { name: 'whiteboard', label: 'Has White Board?' },
  { name: 'projector', label: 'Has Projector w/ HDMI?' },
  { name: 'chalkboard', label: 'Has Chalk Board?' },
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

// Field keys that can carry an inline validation error.
type FieldErrors = {
  name?: string;
  location?: string;
  coverage?: string;
  coords?: string;
  noiselvl?: string;
};

const AddSpotForm: React.FC = () => {
  // Coordinate chosen on the map (required before submitting).
  const [coords, setCoords] = useState<LatLng | null>(null);
  // Per-field error messages, shown inline and in the summary banner.
  const [errors, setErrors] = useState<FieldErrors>({});

  // Refs used to scroll/focus the first invalid field on a failed submit.
  const nameRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const mapSectionRef = useRef<HTMLDivElement>(null);
  const coverageRef = useRef<HTMLSelectElement>(null);
  const noiseRef = useRef<HTMLSelectElement>(null);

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

  // Reset also clears map pin + errors, which the native form reset can't touch.
  const handleReset = () => {
    setCoords(null);
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const name = (data.get('name') as string) ?? '';
    const location = (data.get('location') as string) ?? '';
    const coverage = (data.get('coverage') as string) ?? '';
    const noiselvl = (data.get('noiselvl') as string) ?? '';

    // Collect every problem so the user sees all of them at once, instead of
    // being bounced to the top for one field at a time.
    const nextErrors: FieldErrors = {};
    if (!name.trim()) nextErrors.name = 'Spot name is required.';
    if (!location.trim()) nextErrors.location = 'Location is required.';
    if (!coords) nextErrors.coords = 'Click the map to pin this spot’s location.';
    if (!coverage) nextErrors.coverage = 'Please select a coverage type.';
    if (!noiselvl) nextErrors.noiselvl = 'Please select a noise level.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      // Scroll to and focus the first invalid field, in page order.
      if (nextErrors.name) {
        nameRef.current?.focus();
        nameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (nextErrors.location) {
        locationRef.current?.focus();
        locationRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (nextErrors.coords) {
        mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (nextErrors.coverage) {
        coverageRef.current?.focus();
        coverageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (nextErrors.noiselvl) {
        noiseRef.current?.focus();
        noiseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const images = data.getAll('images').filter(
      (image): image is File => image instanceof File && image.size > 0,
    );
    if (images.length > 5) {
      swal('Too Many Photos', 'Upload no more than 5 photos.', 'warning');
      return;
    }
    if (images.some((image) => !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(image.type))) {
      swal('Unsupported Photo', 'Photos must be JPEG, PNG, WebP, or GIF images.', 'warning');
      return;
    }
    if (images.some((image) => image.size > 4 * 1024 * 1024)) {
      swal('Photo Too Large', 'Each photo must be 4 MB or smaller.', 'warning');
      return;
    }

    await addSpots(data);
    setErrors({});
    const getField = (key: string) => (data.get(key) as string) || 'unknown';

    await addSpots({
      name: name.trim(),
      description: (data.get('description') as string)?.trim() || undefined,
      location: (data.get('location') as string)?.trim() || undefined,
      lat: coords!.lat,
      lng: coords!.lng,
      coverage,
      outlets: getField('outlets'),
      foodAllowed: getField('foodAllowed'),
      microwave: getField('microwave'),
      groupstudy: getField('groupstudy'),
      ac: getField('ac'),
      printer: getField('printer'),
      computers: getField('computers'),
      whiteboard: getField('whiteboard'),
      projector: getField('projector'),
      chalkboard: getField('chalkboard'),
      windows: getField('windows'),
      tutors: getField('tutors'),
      freePaper: getField('freePaper'),
      largeFormatPrinter: getField('largeFormatPrinter'),
      nearBathroom: getField('nearBathroom'),
      nearWaterFountain: getField('nearWaterFountain'),
      nearVendingMachine: getField('nearVendingMachine'),
      nearFoodStore: getField('nearFoodStore'),
      nearBusStop: getField('nearBusStop'),
      nearShuttle: getField('nearShuttle'),
      noiselvl: Number(data.get('noiselvl')) || 1,
      imageUrl: (data.get('imageUrl') as string)?.trim() || undefined,
      comments: (data.get('comments') as string)?.trim() || undefined,
    });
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
                  {/* Validation summary — lists everything still missing */}
                  {Object.keys(errors).length > 0 && (
                    <div className={styles.errorSummary} role="alert">
                      Please fix the following before submitting:
                      <ul>
                        {errors.name && <li>{errors.name}</li>}
                        {errors.location && <li>{errors.location}</li>}
                        {errors.coords && <li>{errors.coords}</li>}
                        {errors.coverage && <li>{errors.coverage}</li>}
                        {errors.noiselvl && <li>{errors.noiselvl}</li>}
                      </ul>
                    </div>
                  )}

                  {/* Name (required) */}
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">
                      Spot Name <span className={styles.required}>*</span>
                    </Form.Label>
                    <input
                      ref={nameRef}
                      type="text"
                      name="name"
                      placeholder="e.g., Hamilton Quiet Zone"
                      className={`form-control rounded-0 ${errors.name ? styles.inputError : ''}`}
                      aria-invalid={errors.name ? true : undefined}
                      onChange={() => clearError('name')}
                    />
                    {errors.name && <span className={styles.fieldError}>{errors.name}</span>}
                  </Form.Group>

                  {/* Description */}
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Description</Form.Label>
                    <textarea
                      name="description"
                      rows={2}
                      placeholder="e.g., Quiet upper floor with individual carrels and natural light."
                      className="form-control rounded-0"
                    />
                  </Form.Group>

                  {/* Location (required) */}
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">
                      Location <span className={styles.required}>*</span>
                    </Form.Label>
                    <input
                      ref={locationRef}
                      type="text"
                      name="location"
                      placeholder="e.g., Hamilton Library 3rd Floor"
                      className={`form-control rounded-0 ${errors.location ? styles.inputError : ''}`}
                      aria-invalid={errors.location ? true : undefined}
                      onChange={() => clearError('location')}
                    />
                    {errors.location && <span className={styles.fieldError}>{errors.location}</span>}
                  </Form.Group>

                  {/* Map location picker (required) */}
                  <div ref={mapSectionRef}>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-semibold">
                        Pin the Location on the Map <span className={styles.required}>*</span>
                      </Form.Label>
                      <LocationPickerWrapper value={coords} onChange={handlePick} />
                      {errors.coords && <span className={styles.fieldError}>{errors.coords}</span>}
                    </Form.Group>
                  </div>

                  {/* Coverage (required) */}
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">
                      Coverage <span className={styles.required}>*</span>
                    </Form.Label>
                    <Form.Select
                      ref={coverageRef}
                      name="coverage"
                      className={`rounded-0 ${errors.coverage ? styles.inputError : ''}`}
                      aria-invalid={errors.coverage ? true : undefined}
                      onChange={() => clearError('coverage')}
                    >
                      <option value="">Select coverage type...</option>
                      {COVERAGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </Form.Select>
                    {errors.coverage && <span className={styles.fieldError}>{errors.coverage}</span>}
                  </Form.Group>

                  {/* Required Amenities */}
                  <h6 className="fw-bold mt-4 mb-3">Required Amenities</h6>
                  <Row>
                    {REQUIRED_AMENITIES.map((field) => (
                      <Col xs={12} sm={6} key={field.name}>
                        <Form.Group className="mb-3">
                          <Form.Label className="fw-semibold">{field.label}</Form.Label>
                          <select name={field.name} defaultValue="unknown" className="form-select rounded-0">
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                            <option value="unknown">Unknown</option>
                          </select>
                        </Form.Group>
                      </Col>
                    ))}
                  </Row>

                  {/* Optional Amenities */}
                  <h6 className="fw-bold mt-4 mb-3">Optional Amenities</h6>
                  <Row>
                    {OPTIONAL_AMENITIES.map((field) => (
                      <Col xs={12} sm={6} key={field.name}>
                        <Form.Group className="mb-3">
                          <Form.Label className="fw-semibold">{field.label}</Form.Label>
                          <select name={field.name} defaultValue="unknown" className="form-select rounded-0">
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                            <option value="unknown">Unknown</option>
                          </select>
                        </Form.Group>
                      </Col>
                    ))}
                  </Row>

                  {/* Adjacency */}
                  <h6 className="fw-bold mt-4 mb-3">Nearby</h6>
                  <Row>
                    {ADJACENCY_FIELDS.map((field) => (
                      <Col xs={12} sm={6} key={field.name}>
                        <Form.Group className="mb-3">
                          <Form.Label className="fw-semibold">{field.label}</Form.Label>
                          <select name={field.name} defaultValue="unknown" className="form-select rounded-0">
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                            <option value="unknown">Unknown</option>
                          </select>
                        </Form.Group>
                      </Col>
                    ))}
                  </Row>

                  {/* Noise Level (required) */}
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">
                      Noise Level <span className={styles.required}>*</span>
                    </Form.Label>
                    <Form.Select
                      ref={noiseRef}
                      name="noiselvl"
                      defaultValue=""
                      className={`rounded-0 ${errors.noiselvl ? styles.inputError : ''}`}
                      aria-invalid={errors.noiselvl ? true : undefined}
                      onChange={() => clearError('noiselvl')}
                    >
                      <option value="">Select noise level...</option>
                      <option value={1}>1 - Whisper (leaves rustling, AC hum)</option>
                      <option value={2}>2 - Quiet (soft conversation)</option>
                      <option value={3}>3 - Moderate (normal talking)</option>
                      <option value={4}>4 - Loud (busy cafe, group chatter)</option>
                      <option value={5}>5 - Very Loud (construction, lawnmower)</option>
                    </Form.Select>
                    {errors.noiselvl && <span className={styles.fieldError}>{errors.noiselvl}</span>}
                  </Form.Group>

                  {/* Study spot photos */}
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Photos</Form.Label>
                    <input
                      type="file"
                      name="images"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      multiple
                      className="form-control rounded-0"
                    />
                    <Form.Text>Upload up to 5 JPEG, PNG, WebP, or GIF images (4 MB each).</Form.Text>
                  </Form.Group>

                  {/* Comments */}
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Comments / Notes</Form.Label>
                    <textarea
                      name="comments"
                      rows={3}
                      placeholder="Any additional notes about this spot..."
                      className="form-control rounded-0"
                    />
                  </Form.Group>

                  {/* Submit & Reset */}
                  <Form.Group className="form-group">
                    <Row className="pt-3">
                      <Col>
                        <Button type="submit" className={`rounded-0 w-100 ${styles.submitBtn}`}>
                          Submit
                        </Button>
                      </Col>
                      <Col>
                        <Button type="reset" className={`rounded-0 w-100 ${styles.resetBtn}`}>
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
