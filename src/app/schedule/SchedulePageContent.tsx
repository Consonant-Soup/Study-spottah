'use client';

import { useState, type MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Col, Container, Row } from 'react-bootstrap';
import type { Spot } from '@prisma/client';
import SpotsSection from '@/components/spots/SpotsSection';
import { toSlug } from '@/components/spots/spotHelpers';
import type { PublicScheduleMeeting, ScheduleMeeting } from '@/components/ScheduleInvitesPanel';
import ScheduleInvitesPanel from '@/components/ScheduleInvitesPanel';
import styles from './page.module.css';

type SchedulePageContentProps = {
  spots: Spot[];
  meetings: ScheduleMeeting[];
  publicMeetings: PublicScheduleMeeting[];
};

const SchedulePageContent = ({ spots, meetings, publicMeetings }: SchedulePageContentProps) => {
  const router = useRouter();
  const [spotError, setSpotError] = useState('');

  const handleSpotSelect = (spotName: string) => {
    const spot = spots.find((entry) => entry.name === spotName);
    if (!spot) {
      setSpotError('This spot is not in the database yet. Choose another spot.');
      return;
    }

    setSpotError('');
    router.push(`/schedule/calendar?spot=${spot.id}`);
  };

  const handleMapSpotSelect = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest<HTMLAnchorElement>(
      '.leaflet-popup-content a[href^="/spots/"]',
    );
    if (!link) return;

    const spot = spots.find((entry) => link.pathname === `/spots/${toSlug(entry.name)}`);
    if (!spot) return;

    event.preventDefault();
    setSpotError('');
    router.push(`/schedule/calendar?spot=${spot.id}`);
  };

  return (
    <main className={styles.page}>
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={12}>
            <p className={styles.eyebrow}>Study groups</p>
            <h1 className={styles.heading}>Plan or join a study session</h1>
            <p className={styles.intro}>
              Choose a study spot, schedule a time, invite your group if you want to, and browse public sessions on campus.
            </p>
          </Col>
        </Row>
        <Row className="g-4 align-items-start">
          <Col lg={7}>
            <section aria-labelledby="plan-session-title">
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>Start a meeting</p>
                  <h2 id="plan-session-title">Choose a study spot</h2>
                </div>
              </div>
              <p className={styles.sectionIntro}>
                Open a map pin and click its spot link to schedule there, or switch to list view to choose by name.
              </p>
              {spotError && <p className={styles.sectionIntro} role="alert">{spotError}</p>}
              <div onClickCapture={handleMapSpotSelect}>
                <SpotsSection spots={spots} onSpotSelect={handleSpotSelect} />
              </div>
            </section>
          </Col>
          <Col lg={5}>
            <ScheduleInvitesPanel meetings={meetings} publicMeetings={publicMeetings} />
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default SchedulePageContent;
